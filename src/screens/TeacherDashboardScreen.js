import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Function imported from the api service
import { getCourses } from '../services/api';

const API_URL = 'http://10.0.2.2:3000/api/v1';
// Main component for displaying teacher's dashboard screen
const TeacherDashboardScreen = ({ navigation }) => {
  // loading state to show activity indicator while fetching data (spinner)
  const [loading, setLoading] = useState(true);
  // list of teacher's courses with function to set the courses state. At the beginning, it is an empty array.
  const [courses, setCourses] = useState([]);
  // teacher's name with function to set the teacher's name state. At the beginning, it is 'Nauczyciel'.
  const [teacherName, setTeacherName] = useState('Nauczyciel');
  // list of recent reservations with function to set the recent reservations state. At the beginning, it is an empty array.
  const [recentReservations, setRecentReservations] = useState([]);
  // list of today's classes with function to set the today's classes state. At the beginning, it is an empty array.
  const [todayClasses, setTodayClasses] = useState([]);
  // statistics state with function to set the statistics state. At the beginning, it is an object with all values set to 0.
  const [stats, setStats] = useState({
    totalCourses: 0,
    todayClasses: 0,
    totalStudents: 0,
    totalReservations: 0,
  });
  // useEffect hook to fetch teacher data when the component is mounted. It calls the fetchTeacherData function.
  useEffect(() => {
    // Calling function when the component is mounted
    fetchTeacherData();
    // ,[] - dependency array is empty, so the effect runs only once
  }, []);
  // Function to fetch teacher data from the API and update the state accordingly
  const fetchTeacherData = async () => {
    // Try-catch block to handle errors during data fetching
    try {
      // Set loading state to true before starting the data fetching process
      setLoading(true);

      // Get the token from AsyncStorage to use it in the API requests for authentication
      const token = await AsyncStorage.getItem('token');
      // Set up headers for the API requests, including the authorization token if it exists
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      };

      // Get the user data from AsyncStorage to retrieve the teacher's name. 
      const userJson = await AsyncStorage.getItem('user');
      const user = userJson ? JSON.parse(userJson) : null;
      // If the user data exists, parse it and set the teacher's name state accordingly. If the first name is not available, default to 'Jan'.
      if (user) {
        setTeacherName(user.first_name || user.firstName || 'Nauczyciel');
      }

      // Download the list of courses from the API using the getCourses function
      const coursesData = await getCourses();
      // Filter the courses to get only those that belong to the teacher based on the teacher's ID
      const teacherCourses = coursesData.filter(c => c.teacher_id === teacherId);
      setCourses(teacherCourses);

      // Fetch the list of reservations from the API
      const reservationsResponse = await fetch(`${API_URL}/reservations`, {
        // Means that we are sending a GET request to the API to retrieve data
        method: 'GET',
        headers: headers,
      });
      // Initialize an empty array to hold the reservations data. 
      let reservationsData = [];
      // If the response is successful, parse the JSON data and store it in the reservationsData variable.
      if (reservationsResponse.ok) {
        reservationsData = await reservationsResponse.json();
      }

      // Fetch student data for each reservation
      const reservationsWithStudents = await Promise.all(
        // Map through the reservationsData array and for each reservation, fetch the corresponding student data from the API.
        reservationsData.map(async (r) => {
          try {
            // Fetch the student data based on the user_id from the reservation
            const userResponse = await fetch(`${API_URL}/users/${r.user_id}`, {
              method: 'GET',
              headers: headers,
            });
            // If the response is successful, parse the JSON data and return an object that includes the reservation data along with the student's name. 
            if (userResponse.ok) {
              const student = await userResponse.json();
              // If the student's name is not available, default to "Student ID: {user_id}"
              return { 
                ...r, 
                student_name: `${student.first_name || ''} ${student.last_name || ''}`.trim() || `Student ID: ${r.user_id}`
              };
            }
            // Return an object that includes the reservation data along with a default student name based on the user_id.
            return { ...r, student_name: `Student ID: ${r.user_id}` };
          } catch (error) {
            return { ...r, student_name: `Student ID: ${r.user_id}` };
          }
        })
      );
      setRecentReservations(reservationsWithStudents);

      // Fetch today's classes for the teacher's courses
      // 2026-08-06T10:30:00.000Z || new Date()
      const today = new Date().toISOString().split('T')[0];
      const todaySchedules = [];
      // Loop through each course and fetch its schedule from the API
      for (const course of teacherCourses) {
        try {
          // Fetch the schedule for the current course based on its ID
          const scheduleResponse = await fetch(`${API_URL}/schedules?course_id=${course.id}`, {
            method: 'GET',
            headers: headers,
          });
          // If the response is successful, parse the JSON data if any of the schedules match today's date.
          if (scheduleResponse.ok) {
            const schedules = await scheduleResponse.json();
            // Loop through each schedule and check if its date matches today's date. 
            // If it does, add it to the todaySchedules array with the course name, time, and room information.
            schedules.forEach(s => { 
              if (s.date === today) {
                // Push an object containing the course name, time, and room information into the todaySchedules array.
                todaySchedules.push({
                  name: course.name,
                  // If the start_time or end_time is not available, default to '--:--' for the time display.
                  time: `${s.start_time?.slice(11, 16) || '--:--'} - ${s.end_time?.slice(11, 16) || '--:--'}`,
                  // If the room information is not available, default to 'brak sali' for the room display.
                  room: s.room || 'brak sali',
                });
              }
            });
          }
        } catch (error) {
          alert('Błąd pobierania harmonogramu zajęć. Spróbuj ponownie później.');
          //console.error('Błąd pobierania harmonogramu:', error);
        }
      }
      setTodayClasses(todaySchedules);

      // Calculate statistics based on the fetched data
      const uniqueStudents = [...new Set(reservationsData.map(r => r.user_id))];
      // Update the stats state with the calculated statistics, including total courses, today's classes, total students, and total reservations.
      setStats({
        totalCourses: teacherCourses.length,
        todayClasses: todaySchedules.length,
        totalStudents: uniqueStudents.length,
        totalReservations: reservationsData.length,
      });

    } catch (error) {
      alert('Błąd pobierania danych nauczyciela. Spróbuj ponownie później.');
      //console.error('Błąd pobierania danych nauczyciela:', error);
    } finally {
      setLoading(false);
    }
  };
  // Function to render each statistic item in the flatList. It takes an item as a prop and returns a styled View containing the statistic value
  const renderStatItem = ({ item }) => (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
    </View>
  );
  // Function to render each reservation item in the flatList. It takes an item as a prop and returns a styled View containing the student's name, course name, and reservation status.
  const renderReservationItem = ({ item }) => (
    <View style={styles.reservationItem}>
      <Text style={styles.reservationStudent}>{item.student_name || `Student ID: ${item.user_id}`}</Text>
      <Text style={styles.reservationCourse}>Angielski</Text>
      <View style={[
        styles.statusBadge,
        item.status === 'confirmed' ? styles.statusConfirmed : styles.statusPending
      ]}>
        <Text style={styles.statusText}>
          {item.status === 'confirmed' ? '✅ Potwierdzona' : '⏳ Oczekująca'}
        </Text>
      </View>
    </View>
  );
  // Function to render each today's class item in the flatList. 
  // It takes an item as a prop and returns a styled View containing the class name, time, and room information.
  const renderTodayClass = ({ item }) => (
    <View style={styles.todayClassItem}>
      <Text style={styles.todayClassName}>{item.name}</Text>
      <Text style={styles.todayClassTime}>{item.time}</Text>
      <Text style={styles.todayClassRoom}>📍 {item.room}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }
  // Array of statistics items to be displayed in the dashboard. Each item contains a label and its corresponding value from the stats state.
  const statsItems = [
    { label: 'Kursy', value: stats.totalCourses },
    { label: 'Dzisiejsze zajęcia', value: stats.todayClasses },
    { label: 'Studenci', value: stats.totalStudents },
    { label: 'Rezerwacje', value: stats.totalReservations },
  ];
  // The main return statement of the TeacherDashboardScreen component. 
  // It renders the dashboard UI, including the header, statistics, today's classes, recent reservations, and navigation buttons.
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👨‍🏫 Panel Nauczyciela</Text>
        <Text style={styles.headerSubtitle}>
          Zalogowano pomyślnie. Witaj, {teacherName}!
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

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📚 Dzisiejsze zajęcia</Text>
        {todayClasses.length === 0 ? (
          <Text style={styles.emptyText}>Brak dzisiejszych zajęć</Text>
        ) : (
          <FlatList
            data={todayClasses}
            renderItem={renderTodayClass}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Ostatnie rezerwacje</Text>
        {recentReservations.length === 0 ? (
          <Text style={styles.emptyText}>Brak rezerwacji</Text>
        ) : (
          <FlatList
            data={recentReservations}
            renderItem={renderReservationItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        )}
      </View>

      <TouchableOpacity
        style={styles.manageButton}
        onPress={() => navigation.navigate('Moje kursy')}
      >
        <Text style={styles.manageButtonText}>📚 Zarządzaj kursami</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.manageButton, styles.calendarButton]}
        onPress={() => navigation.navigate('Kalendarz')}
      >
        <Text style={styles.manageButtonText}>📅 Mój kalendarz</Text>
      </TouchableOpacity>

      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: 'white', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1e293b' },
  headerSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  statsContainer: { padding: 16 },
  statsRow: { justifyContent: 'space-between', marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: 'white', borderRadius: 12, padding: 16, marginHorizontal: 4, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#1e293b' },
  statLabel: { fontSize: 14, color: '#64748b', marginTop: 4 },
  section: { backgroundColor: 'white', padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1e293b', marginBottom: 12 },
  todayClassItem: { backgroundColor: '#f8fafc', padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  todayClassName: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  todayClassTime: { fontSize: 14, color: '#64748b', marginTop: 4 },
  todayClassRoom: { fontSize: 14, color: '#94a3b8', marginTop: 2 },
  reservationItem: { backgroundColor: '#f8fafc', padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  reservationStudent: { fontSize: 16, fontWeight: '500', color: '#1e293b' },
  reservationCourse: { fontSize: 14, color: '#64748b', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginTop: 4 },
  statusConfirmed: { backgroundColor: '#dcfce7' },
  statusPending: { backgroundColor: '#fef3c7' },
  statusText: { fontSize: 12, fontWeight: '500' },
  manageButton: { backgroundColor: '#6366f1', marginHorizontal: 16, marginBottom: 12, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  calendarButton: { backgroundColor: '#8b5cf6' },
  manageButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  emptyText: { color: '#94a3b8', fontSize: 14, textAlign: 'center', paddingVertical: 20 },
  footer: { height: 20 },
});

export default TeacherDashboardScreen;