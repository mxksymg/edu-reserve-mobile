import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:3000/api/v1';

const TeacherCalendarScreen = () => {
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  const daysOfWeek = [
    { key: 0, name: 'Niedziela' },
    { key: 1, name: 'Poniedziałek' },
    { key: 2, name: 'Wtorek' },
    { key: 3, name: 'Środa' },
    { key: 4, name: 'Czwartek' },
    { key: 5, name: 'Piątek' },
    { key: 6, name: 'Sobota' },
  ];

  useEffect(() => {
    fetchCalendarData();
  }, []);

  const fetchCalendarData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      };

      // 🔹 KROK 1: Pobierz WSZYSTKIE rezerwacje (dla nauczyciela)
      const reservationsResponse = await fetch(`${API_URL}/reservations`, {
        method: 'GET',
        headers: headers,
      });

      let allReservations = [];
      if (reservationsResponse.ok) {
        allReservations = await reservationsResponse.json();
      }

      // 🔹 KROK 2: Wyciągnij schedule_id z rezerwacji (tylko unikalne)
      const scheduleIds = [...new Set(allReservations.map(r => r.schedule_id))];
      console.log('📋 Schedule IDs z rezerwacjami:', scheduleIds);

      // 🔹 KROK 3: Pobierz harmonogramy dla tych schedule_id
      const schedulesWithReservations = await Promise.all(
        scheduleIds.map(async (scheduleId) => {
          try {
            const scheduleResponse = await fetch(`${API_URL}/schedules/${scheduleId}`, {
              method: 'GET',
              headers: headers,
            });
            if (scheduleResponse.ok) {
              const schedule = await scheduleResponse.json();
              // Policz ile rezerwacji ma ten harmonogram
              const count = allReservations.filter(r => r.schedule_id === scheduleId).length;
              return {
                ...schedule,
                reservation_count: count,
              };
            }
            return null;
          } catch (error) {
            return null;
          }
        })
      );

      // 🔹 KROK 4: Odfiltruj null i posortuj po dniu tygodnia
      const filteredSchedules = schedulesWithReservations
        .filter(s => s !== null)
        .sort((a, b) => a.weekday - b.weekday);

      console.log('📅 Harmonogramy z rezerwacjami:', filteredSchedules.length);
      setSchedules(filteredSchedules);

    } catch (error) {
      console.error('Błąd pobierania kalendarza:', error);
    } finally {
      setLoading(false);
    }
  };

  // Grupowanie zajęć po dniach tygodnia
  const getSchedulesByDay = (dayKey) => {
    return schedules.filter(s => s.weekday === dayKey);
  };

  // Formatowanie godziny
  const formatTime = (time) => {
    if (!time) return '--:--';
    return time.slice(11, 16);
  };

  const filteredSchedules = selectedDay !== null 
    ? getSchedulesByDay(selectedDay) 
    : schedules;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // 🔹 Sprawdź czy są jakieś zajęcia
  const totalClasses = schedules.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📅 Mój kalendarz</Text>
        <Text style={styles.headerSubtitle}>
          {totalClasses === 0 
            ? 'Brak zajęć z rezerwacjami'
            : `Znaleziono ${totalClasses} zajęć z rezerwacjami`
          }
        </Text>
      </View>

      {/* Przyciski dni tygodnia */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll}>
        {daysOfWeek.map((day) => {
          const daySchedules = getSchedulesByDay(day.key);
          const hasClasses = daySchedules.length > 0;
          const isSelected = selectedDay === day.key;

          return (
            <TouchableOpacity
              key={day.key}
              style={[
                styles.dayButton,
                isSelected && styles.dayButtonActive,
                hasClasses && styles.dayButtonHasClasses,
              ]}
              onPress={() => {
                if (selectedDay === day.key) {
                  setSelectedDay(null);
                } else {
                  setSelectedDay(day.key);
                }
              }}
              disabled={!hasClasses}
            >
              <Text style={[
                styles.dayButtonText,
                isSelected && styles.dayButtonTextActive,
                !hasClasses && styles.dayButtonTextDisabled,
              ]}>
                {day.name}
              </Text>
              {hasClasses && (
                <View style={styles.classesBadge}>
                  <Text style={styles.classesBadgeText}>{daySchedules.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Lista zajęć */}
      <ScrollView style={styles.schedulesList}>
        {filteredSchedules.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {selectedDay !== null 
                ? 'Brak zajęć z rezerwacjami w tym dniu'
                : 'Wybierz dzień tygodnia, aby zobaczyć zajęcia z rezerwacjami'}
            </Text>
          </View>
        ) : (
          filteredSchedules.map((schedule, index) => (
            <View key={index} style={styles.scheduleCard}>
              <View style={styles.scheduleHeader}>
                <Text style={styles.scheduleTime}>
                  {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                </Text>
                <Text style={styles.scheduleRoom}>📍 {schedule.room}</Text>
              </View>
              <Text style={styles.scheduleCourse}>
                📚 {schedule.course?.name || 'Kurs'}
              </Text>
              <View style={styles.reservationBadge}>
                <Text style={styles.reservationBadgeText}>
                  👥 {schedule.reservation_count} {schedule.reservation_count === 1 ? 'osoba zapisana' : 'osoby zapisane'}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  daysScroll: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    maxHeight: 80,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dayButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  dayButtonHasClasses: {
    borderColor: '#6366f1',
  },
  dayButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  dayButtonTextActive: {
    color: 'white',
  },
  dayButtonTextDisabled: {
    color: '#cbd5e1',
  },
  classesBadge: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  classesBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  schedulesList: {
    flex: 1,
    padding: 16,
  },
  scheduleCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scheduleTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  scheduleRoom: {
    fontSize: 14,
    color: '#64748b',
  },
  scheduleCourse: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1e293b',
  },
  reservationBadge: {
    marginTop: 8,
    backgroundColor: '#eef2ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  reservationBadgeText: {
    fontSize: 12,
    color: '#6366f1',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
});

export default TeacherCalendarScreen;