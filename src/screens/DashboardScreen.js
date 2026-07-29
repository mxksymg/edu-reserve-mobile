// Imports Reacts, useState hook for managing state in the component and useEffect hook for performing side effects in the component.
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';

// 
import { useFocusEffect } from '@react-navigation/native';

// Storage on the device (similar to localStorage in a web browser). It stores the JWT token and user data.
import AsyncStorage from '@react-native-async-storage/async-storage';

// getCurrentUser – function that retrieves the logged-in user's data from AsyncStorage, getDashboardStats function that fetches dashboard statistics 
// from the API (Reservations, Today, Completed, Spent). getUserReservations function that retrieves the user's reservation list from the API.
import { getCurrentUser, getDashboardStats, getUserReservations } from '../services/api';

// A component that renders data on the screen.
const DashboardScreen = () => {
  // loading – state variable. true means the data is being loaded, while false means it has finished loading. setLoading function used to update the 
  // loading state. useState(true) – initializes the loading state to true, so a loading spinner is displayed immediately.
  const [loading, setLoading] = useState(true);
  // stats – object that stores the values displayed in the statistics section at the top of the screen.
  // setStats - function used to update a value.
  // totalReservations – the total number of reservations, todayReservations – the number of reservations scheduled for today.
  // completedReservations – the number of completed reservations, totalSpent – the total amount of money spent on course reservations.
  const [stats, setStats] = useState({
    totalReservations: 0,
    todayReservations: 0,
    completedReservations: 0,
    totalSpent: 0,
  });
  // upcomingClasses – list of upcoming classes (confirmed reservations with a date greater than or equal to today).
  // setUpcomingClasses – function used to update this list.
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  // reservations – list of all user reservations, regardless of their date, setReservations – function used to update this list.
  const [reservations, setReservations] = useState([]);
  // userName – user's full name, displayed in the welcome message. setUserName – function used to update the user's name.
  // It is initialized with the default value 'Użytkownik' in case the user's name cannot be retrieved.
  const [userName, setUserName] = useState('Użytkownik');
  // reservationDates – list of dates (in YYYY-MM-DD format) on which the user has reservations. setReservationDates – function used to update this list.
  // It is used by the calendar. Days with reservations will receive a grey border.
  const [reservationDates, setReservationDates] = useState([]);

  //
  const getWeekDays = () => {
    // Creates a Date object containing the current date and time.
    const today = new Date();
    // getDay() – returns the day of the week as a number (0 = Sunday, 1 = Monday, ..., 6 = Saturday).
    const currentDay = today.getDay();
    // Calculates how many days need to be moved back to reach Monday. If today is Sunday (0), it moves back by 6 days.
    // Otherwise, it moves back by currentDay - 1 days (for example, Tuesday = 2, so it moves back by 1 day).
    const mondayOffset = currentDay === 0 ? 6 : currentDay - 1;
    // Creates a copy of today's date (new Date(today)). setDate() – sets the day of the month.
    // Subtracts mondayOffset days to get the Monday of the current week.
    const monday = new Date(today);
    monday.setDate(today.getDate() - mondayOffset);
    // Creates an empty array. Loop runs 7 times. Copies the Monday date, adds i days (Monday + 0, Tuesday + 1, ... Sunday + 6).
    // Adds an object containing : day – the day of the month, month – the month (0–11), year – the year,
    // isToday – true if this date is today. Returns an array containing 7 days.
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      days.push({
        day: day.getDate(),
        month: day.getMonth(),
        year: day.getFullYear(),
        isToday: day.toDateString() === today.toDateString(),
      });
    }
    return days;
  };
  // weekDays – calls the function and stores the result (7 days)
  const weekDays = getWeekDays();
  // currentMonth – creates a string such as "lipiec 2026" in Polish.
  const currentMonth = new Date().toLocaleString('pl', { month: 'long', year: 'numeric' });
  // useEffect – runs after the component's first render, () => { fetchDashboardData(); } – calls the function responsible for fetching data.
  // [] – empty dependency array, meaning the effect will run only once (when the component is mounted).
  useEffect(() => {
    fetchDashboardData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;
      
      const loadData = async () => {
        if (isActive) {
          await fetchDashboardData();
        }
      };
      
      loadData();
      
      return () => {
        isActive = false;
      };
    }, [])
  );


  // Main data fetching function
  const fetchDashboardData = async () => {
    // try – block where is attempt to execute code. If something goes wrong, the error is handled by the catch block.
    // setLoading(true) – sets loading to true, which displays the loading spinner.
    try {
      setLoading(true);
      // await getCurrentUser() – waits for the user data to be retrieved from AsyncStorage.
      const user = await getCurrentUser();
      // user?.id – safely accesses the user ID. If user is null or undefined, userId will also be null and no error will be thrown.
      const userId = user?.id;
      // If userId is null or undefined, the user is not logged in.
      if (!userId) {
        // Displays an informational alert.
        Alert.alert('Brak ID', 'Używam domyślnego 9');
        // Fetches statistics for the default ID 9 (test).
        const statsData = await getDashboardStats(9);
        // Updates the state with the retrieved data.
        setStats(statsData);
        setUserName('Konrad');
        // Sets loading = false and ends the function using return.
        setLoading(false);
        return;
      }
      // Gets the user's first name (first_name or firstName) => (backend or fontend) and last name (last_name or lastName). 
      // If one of the fields is missing, it uses an empty string ''..
      const firstName = user.first_name || user.firstName || '';
      const lastName = user.last_name || user.lastName || '';

      // Combines the first name and last name and removes unnecessary spaces using trim().
      // If no name is available, it sets the value to 'User'
      setUserName(`${firstName} ${lastName}`.trim() || 'Użytkownik');
    
      // await getDashboardStats(userId) – waits for the API response containing statistics for the selected user.
      const statsData = await getDashboardStats(userId);
      // setStats(statsData) – saves the received statistics in the state and refreshes the displayed data on the screen.
      setStats(statsData);

      // await getUserReservations(userId) – waits for the user's reservation list to be retrieved from the API.
      const reservationsData = await getUserReservations(userId);
      // setReservations(reservationsData) – saves the reservations in the component state.
      setReservations(reservationsData);

      // reservationsData – a list of reservations.
      const dates = reservationsData
        // .filter(r => r.date) – keeps only reservations that have a date field (not null or undefined).
        .filter(r => r.date)
        // .map(r => r.date) – converts the reservation list into a list containing only dates (for example, ['2026-07-27', '2026-07-29']).
        .map(r => r.date);
      // Saves the dates in the state (used by the calendar). 
      setReservationDates(dates);

      // Creates today's date in the YYYY-MM-DD format. new Date() – creates a Date object with the current date and time.
      // .toISOString() – converts the date into a string, for example: "2026-07-27T10:00:00.000Z".
      // .split('T')[0] – takes the part before T, resulting in: "2026-07-27".
      const today = new Date().toISOString().split('T')[0];

      // filter – checks all reservations and keeps only those that meet the required conditions:
      const upcoming = reservationsData.filter(r => {
        // hasDate – the reservation has a date and the date is greater than or equal to today.
        const hasDate = r.date && r.date >= today;
        // isConfirmed – the reservation status is 'confirmed' (confirmed).
        const isConfirmed = r.status === 'confirmed';
        // Returns only reservations that satisfy both conditions.
        return hasDate && isConfirmed;
      });

      // sort – sorts the list in ascending order by date.
      // localeCompare – compares two date strings (for example, '2026-07-27' is before '2026-07-29').
      upcoming.sort((a, b) => a.date.localeCompare(b.date));

      // slice(0, 5) – takes the first 5 elements from the list (the nearest upcoming classes).
      // setUpcomingClasses – saves the data in the state and refreshes the list displayed on the screen.
      setUpcomingClasses(upcoming.slice(0, 5));
    
    // catch – if an error occurs inside the try block (for example, no internet connection or an invalid API response), this block is executed.
    } catch (error) {
      // Alert.alert – displays an error message in a popup window
      Alert.alert('❌ Błąd', error.message || 'Nieznany błąd');
      //console.error – logs the error in the console for debugging purposes.
      //console.error('❌ Błąd pobierania danych:', error);
    // finally – always executes, even if an error occurs. It disables the loading spinner by calling setLoading(false).    
    } finally {
      setLoading(false);
    }
  };
  // Creates a constant named renderStatItem that stores a function.
  // ({ item }) - function takes an item object as a parameter, which contains label and value properties.
  const renderStatItem = ({ item }) => (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
    </View>
  );

  const renderUpcomingItem = ({ item }) => {
    // Extracts the day number from the date (for example, 27 from 2026-07-27).
    // If item.date exists, it extracts the day from the date; otherwise, it uses an empty string ('').
    // new Date(item.date).getDate() - creates a Date object and retrieves the day number of the month.
    const dayOfMonth = item.date ? new Date(item.date).getDate() : '';
    
    return (
      <View style={styles.upcomingCard}>
        <Text style={styles.upcomingTitle}>{item.course_name || 'Zajęcia'}</Text>
        <Text style={styles.upcomingDetails}>
          {item.weekday_name || 'Brak daty'} {dayOfMonth} • {item.start_time}–{item.end_time} ({item.room})
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  const todayClasses = stats.todayReservations || 0;

  const statsItems = [
    { label: 'Rezerwacje', value: stats.totalReservations || 0 },
    { label: 'Dzisiaj', value: stats.todayReservations || 0 },
    { label: 'Ukończone', value: stats.completedReservations || 0 },
    { label: 'Wydano', value: `${stats.totalSpent?.toFixed(2) || '0,00'} zł` },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Dzień dobry, {userName}!</Text>
        <Text style={styles.subGreeting}>
          {todayClasses === 0
            ? 'Nie masz dziś zajęć. Miłego dnia! 😊'
            : `Masz ${todayClasses} zajęć dziś`}
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <FlatList
          data={statsItems}
          renderItem={renderStatItem}
          keyExtractor={(item, index) => index.toString()}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.statsRow}
        />
      </View>

      {/* Kalendarz */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📅 {currentMonth}</Text>
        <View style={styles.calendarContainer}>
          <View style={styles.calendarRow}>
            {['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'].map((day) => (
              <Text key={day} style={styles.dayHeader}>{day}</Text>
            ))}
          </View>
          <View style={styles.calendarRow}>
            {weekDays.map((item, index) => {
              const dateStr = `${item.year}-${String(item.month + 1).padStart(2, '0')}-${String(item.day).padStart(2, '0')}`;
              const hasReservation = reservationDates.includes(dateStr);
              
              return (
                <Text 
                  key={index} 
                  style={[
                    styles.dayCell,
                    item.isToday && styles.todayCell,
                    hasReservation && styles.dayWithReservation,
                  ]}
                >
                  {item.day}
                </Text>
              );
            })}
          </View>
        </View>
      </View>

      {/* Nadchodzące zajęcia */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📚 Nadchodzące zajęcia</Text>
        {upcomingClasses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Brak nadchodzących zajęć</Text>
          </View>
        ) : (
          <FlatList
            data={upcomingClasses}
            renderItem={renderUpcomingItem}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false}
          />
        )}
      </View>

      {/* Twoje rezerwacje */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Twoje rezerwacje</Text>
        {reservations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Nie masz jeszcze żadnych rezerwacji</Text>
          </View>
        ) : (
          <FlatList
            data={reservations}
            renderItem={({ item }) => {
              const dayOfMonth = item.date ? new Date(item.date).getDate() : '';
              const statusColor = item.status === 'confirmed' ? '#22c55e' : 
                                item.status === 'pending' ? '#f59e0b' : 
                                item.status === 'cancelled' ? '#ef4444' : '#94a3b8';
              
              return (
                <View style={styles.reservationCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.reservationText}>
                      {item.course_name || 'Kurs'}
                    </Text>
                    <Text style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                      {item.status_label || '⏳ Oczekująca'}
                    </Text>
                  </View>
                  <Text style={styles.reservationDetails}>
                    {item.weekday_name || item.weekday || 'Brak daty'} {dayOfMonth} • {item.start_time} – {item.end_time} ({item.room})
                  </Text>
                </View>
              );
            }}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false}
          />
        )}
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: '#64748b',
  },
  statsContainer: {
    marginBottom: 20,
  },
  statsRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  calendarContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    width: 36,
    textAlign: 'center',
  },
  dayCell: {
    fontSize: 16,
    color: '#1e293b',
    width: 36,
    textAlign: 'center',
    paddingVertical: 4,
  },
  todayCell: {
    backgroundColor: '#6366f1',
    color: 'white',
    borderRadius: 20,
    fontWeight: 'bold',
  },
  dayWithReservation: {
    borderWidth: 2,
    borderColor: '#94a3b8',
    borderRadius: 20,
    paddingVertical: 2,
  },
  emptyCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  footer: {
    height: 20,
  },
  upcomingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  upcomingDetails: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  reservationCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reservationText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },
  reservationDetails: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
});

export default DashboardScreen;