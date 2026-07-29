// 
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
// functions imported from api.js
import { getCourses, getScheduleForCourse, createReservation } from '../services/api';
// route – an object containing the parameters passed during navigation (for example, courseId).
// navigation – an object used for navigation between screens.
const CourseDetailScreen = ({ route, navigation }) => {
  // Extracts the courseId value from the route.params object.
  const { courseId } = route.params;
  // course – stores the course data, setCourse – function used to update the course state 
  // It is initially set to null, meaning that the course data has not been loaded yet.
  const [course, setCourse] = useState(null);
  // schedules – stores the list of schedules (available time slots) for the selected course, setSchedules – function used to update the schedules state
  // It is initially set to an empty array [], meaning that no schedules have been loaded yet.
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  // selectedSchedule – stores the schedule selected by the user, setSelectedSchedule – function used to update the selectedSchedule state.
  // It is initially set to null, meaning that no schedule has been selected yet.
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  // useEffect – runs after the component is mounted, fetchData – asynchronous function that retrieves the required data.
  // await getCourses() – waits for the list of all courses to be retrieved.
  // .find() – searches for the course where id matches courseId, setCourse(found) – saves the found course in the component state.
  // await getScheduleForCourse(courseId) – waits for the schedule of the selected course to be retrieved.
  // setSchedules(scheduleData) – saves the schedule in the component state, catch – if an error occurs, it displays an error message.
  // finally – always disables the loading spinner by calling setLoading(false), [courseId] – if courseId changes, the effect runs again.
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Downloading course
        const courses = await getCourses();
        const found = courses.find((c) => c.id === courseId);
        setCourse(found);

        // Downloading schedule for course
        const scheduleData = await getScheduleForCourse(courseId);
        setSchedules(scheduleData);
      } catch (error) {
        console.error('Błąd pobierania danych:', error);
        Alert.alert('Błąd', 'Nie udało się pobrać danych kursu');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [courseId]);

  // if (!selectedSchedule) – checks whether a schedule has been selected. If not, it displays an alert.
  // await createReservation(selectedSchedule.id) – sends a request to the API to create a reservation for the selected schedule.
  // result – response returned by the API (for example, { success: true } or { error: '...' }).
  // if (result.error) – if the response contains an error, it displays the error message.
  // Alert.alert – shows a confirmation message indicating that the reservation was successful.
  // onPress: () => { navigation.navigate('Main', { screen: 'Dashboard' }); } – when the user taps "OK", they are redirected back to the Dashboard
  // catch – if something goes wrong (for example, no internet connection), it displays an error message.
  const handleReservation = async () => {
    if (!selectedSchedule) {
      Alert.alert('Wybierz termin', 'Proszę wybrać termin zajęć');
      return;
    }

    try {
      // Calling API
      const result = await createReservation(selectedSchedule.id);
      if (result.error) {
        Alert.alert('❌ Błąd', result.error);
        return;
      }
      Alert.alert('✅ Rezerwacja', 
        'Zapisano na termin: ' + selectedSchedule.weekday_name + ' ' + selectedSchedule.start_time + ' ' + selectedSchedule.end_time,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Main', { screen: 'Dashboard' });
            }}]);
    } catch (error) {
      Alert.alert('❌ Błąd', 'Nie udało się zapisać na kurs: ' + error.message);
    }
  };

  // Groups schedules (time slots) by the day of the week, making them easier to display in the user interface.
  const groupSchedulesByDay = () => {
    // grouped – object that stores the grouped schedules, where the key is the name of the day (for example, "Monday") and the value is an array of schedules for that day.
    const grouped = {};
    // schedules.forEach() - iterates through every schedule item in the schedules array. Checks if a group for the given day already exists. 
    // if (!grouped[s.weekday_name]) - checks whether there is already an array assigned to that weekday. If not, it creates a new empty array.
    // Adds the schedule to the correct group – grouped[s.weekday_name].push(s) adds the schedule item to the array corresponding to its weekday.
    schedules.forEach(s => {
      if (!grouped[s.weekday_name]) {
        grouped[s.weekday_name] = [];
      }
      grouped[s.weekday_name].push(s);
    });
    return grouped;
  };
  // If loading = true, it displays a spinner instead of the screen content.
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }
  // If course = null or undefined, it displays the message "Kurs nie znaleziony" instead of showing an empty screen.
  if (!course) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Kurs nie znaleziony</Text>
      </View>
    );}

  // Function that groups schedules by the day of the week.
  const groupedSchedules = groupSchedulesByDay();

  return (
    <ScrollView style={styles.container}>
      {/* Back button */}
      {/* TouchableOpacity - reacts to touch */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Powrót do listy kursów</Text>
      </TouchableOpacity>

      {/* Header of course */}
      <View style={styles.headerCard}>
        <Text style={styles.courseName}>{course.name}</Text>
        <View style={styles.tagsContainer}>
          {course.level && (
            <View style={[styles.tag, styles.levelTag]}>
              <Text style={styles.tagText}>{course.level}</Text>
            </View>
          )}
          {course.category && (
            <View style={[styles.tag, styles.categoryTag]}>
              <Text style={styles.tagText}>{course.category}</Text>
            </View>
          )}
        </View>
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingText}>⭐ ★ ★ ★ ★ (24 opinie)</Text>
        </View>
      </View>

      {/* Course description*/}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opis kursu</Text>
        <Text style={styles.descriptionText}>
          {course.description || 'Brak opisu'}
        </Text>
      </View>

      {/* Course details */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Czas trwania</Text>
          <Text style={styles.detailValue}>{course.duration || 0} godzin</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Max studentów</Text>
          <Text style={styles.detailValue}>{course.max_students || 0}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Cena</Text>
          <Text style={styles.detailValue}>{course.price || 0} zł</Text>
        </View>
      </View>

      {/* Available slots */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dostępne terminy</Text>
        {/* Object.keys(groupedSchedules).length === 0 – checks whether the object containing grouped schedules is empty.
        Object.keys() – extracts all keys (day names) from the object, for example: ["Monday", "Tuesday"].
        .length === 0 – if there are no keys, it means that no schedules are available. */}
        {/* ? ( – the ternary operator. If there are no available schedules, this part of the code is executed. */}
        {Object.keys(groupedSchedules).length === 0 ? (
          {/* <Text style={styles.emptyText}> – displays the message "No available schedules".
          emptyText – the style applied to the empty message (gray, centered text). */}
          <Text style={styles.emptyText}>Brak dostępnych terminów</Text>
        {/* : ( – the part after the colon. Executes when schedules are available. */}
        ) : (
          {/* Object.keys(groupedSchedules).map((day) => ( – iterates through each day of the week stored in the grouped schedules object.
          day – represents the name of the day, for example "Monday" */}
          Object.keys(groupedSchedules).map((day) => (
            {/* <View key={day} style={styles.dayGroup}> – a container for all schedules belonging to one day.
            key={day} – a unique key for React; each day must have its own identifier so React can correctly track elements.
            dayGroup – a style applied to the group container (for example, adding bottom spacing between days).*/}
            <View key={day} style={styles.dayGroup}>
              {/* <Text style={styles.dayTitle}>{day}</Text> – displays the name of the day (for example, "Monday").
              dayTitle – a style applied to the day name (larger font size and bold text).*/}
              <Text style={styles.dayTitle}>{day}</Text>
              {/* groupedSchedules[day].map((schedule, index) => ( – iterates through every schedule item for the selected day.
              schedule – represents a single schedule entry (for example, it contains id, start_time, end_time, room).
              index – the item's position number in the array (used as a React key). */}
              {groupedSchedules[day].map((schedule, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.timeSlot,
                    {/* style={[ styles.timeSlot, selectedSchedule?.id === schedule.id && styles.timeSlotSelected ]} – combines two styles into one array:
                    timeSlot – basic style of the schedule button (background, rounded corners, border).
                    timeSlotSelected – additional style that activates when the schedule is selected (selectedSchedule.id matches schedule.id) */}
                    selectedSchedule?.id === schedule.id && styles.timeSlotSelected,
                  ]}
                  onPress={() => setSelectedSchedule(schedule)}
                >
                  <Text style={styles.timeText}>
                    {schedule.start_time} - {schedule.end_time}
                  </Text>
                  <Text style={styles.roomText}>Sala {schedule.room}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </View>

      {/* Wybór terminu i przycisk zapisu */}
      <View style={styles.reservationSection}>
        <Text style={styles.reservationLabel}>Wybierz termin:</Text>
        <Text style={styles.selectedTerm}>
          {selectedSchedule 
            ? `${selectedSchedule.weekday_name} ${selectedSchedule.start_time} - ${selectedSchedule.end_time}`
            : 'Wybierz termin'
          }
        </Text>
        <TouchableOpacity 
          style={styles.reserveButton} 
          onPress={handleReservation}
        >
          <Text style={styles.reserveButtonText}>Zapisz się na kurs</Text>
        </TouchableOpacity>

        <View style={styles.infoRow}>
          <Text style={styles.infoText}>🔒 Bezpieczna rezerwacja</Text>
          <Text style={styles.infoText}>✉️ Potwierdzenie emailem</Text>
        </View>
      </View>

      {/* Kontakt */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kontakt</Text>
        <View style={styles.teacherCard}>
          <Text style={styles.teacherName}>👨‍🏫 Jan Nauczyciel</Text>
          <Text style={styles.teacherEmail}>jan.nauczyciel@example.com</Text>
        </View>
      </View>

      <View style={styles.footer} />
    </ScrollView>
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
  errorText: {
    fontSize: 16,
    color: '#ef4444',
  },

  // Przycisk powrotu
  backButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButtonText: {
    fontSize: 16,
    color: '#6366f1',
    fontWeight: '500',
  },

  // Nagłówek kursu
  headerCard: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
  },
  courseName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelTag: {
    backgroundColor: '#eef2ff',
  },
  categoryTag: {
    backgroundColor: '#f1f5f9',
  },
  tagText: {
    fontSize: 12,
    color: '#64748b',
  },
  ratingContainer: {
    marginTop: 4,
  },
  ratingText: {
    fontSize: 14,
    color: '#64748b',
  },

  // Sekcje
  section: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: '#475569',
    lineHeight: 24,
  },

  // Szczegóły
  detailsGrid: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
    justifyContent: 'space-around',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 4,
  },

  // Terminy
  dayGroup: {
    marginBottom: 12,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 6,
  },
  timeSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  timeSlotSelected: {
    backgroundColor: '#eef2ff',
    borderColor: '#6366f1',
  },
  timeText: {
    fontSize: 14,
    color: '#1e293b',
  },
  roomText: {
    fontSize: 14,
    color: '#64748b',
  },

  // Rezerwacja
  reservationSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 12,
  },
  reservationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  selectedTerm: {
    fontSize: 16,
    color: '#6366f1',
    marginBottom: 12,
  },
  reserveButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  reserveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoText: {
    fontSize: 14,
    color: '#64748b',
  },

  // Kontakt
  teacherCard: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },
  teacherEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },

  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    paddingVertical: 12,
  },
  footer: {
    height: 20,
  },
});

export default CourseDetailScreen;