// Imports Reacts, useState hook for managing state in the component and useEffect hook for performing side effects in the component.
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  // Provides a scrolling container for the course details. It allows the user to scroll through the content if it exceeds the screen size.
  ScrollView,
  ActivityIndicator,
} from 'react-native';
// Imports the getCourses function from the api.js file, which is used to fetch the list of courses from the backend.
import { getCourses } from '../services/api';

// Defines the CourseDetailScreen component, which displays detailed information about a specific course. It receives the route object as a prop
// which contains parameters passed during navigation ( { courseId: item.id } from CoursesScreen.js).
const CourseDetailScreen = ({ route }) => {
  // Destructures the courseId from the route parameters (route.params). This ID is used to fetch the specific course details from the backend.
  const { courseId } = route.params;
  // Creates a state for the course details. It will hold the data fetched from the backend for the specific course. 
  // useState(null) - state is asigned with null, telling that no course is available for now. 
  const [course, setCourse] = useState(null);
  // Creates a state for the loading indicator. It is used to show a spinner while the course details are being fetched.
  const [loading, setLoading] = useState(true);
  
  // Executes the effect when the component is ready or when the courseId changes.
  useEffect(() => {
    // Defines an asynchronous function to fetch the specific course details from the backend.
    const fetchCourse = async () => {
      // Calls the getCourses function from api.js to fetch all courses. It waits for the response before continuing. Its and array.  
      const data = await getCourses();
      // .find(...) - searches through the array to find the one that matches the parameters and returns the first found or undefined if no match
      // (c) => - callback function that takes a course (c) as an argument.
      // c.id === courseId - checks if the id of the course (c.id) matches the courseId passed as a parameter.
      const found = data.find((c) => c.id === courseId);
      // Updates the course state with the found course details. This will trigger a re-render of the component to display the course details.
      setCourse(found);
      // Sets the loading state to false, which will hide the spinner on the screen.
      setLoading(false);
    };
    // Calls the fetchCourse function to initiate the fetching of course details when the component is ready or when the courseId changes.
    fetchCourse();
  // The dependency array [courseId] means this effect will run again if the courseId changes.
  }, [courseId]);
  // Checks if the loading state is true.
  if (loading) {
    // Displays a loading spinner while the course details are being fetched.
    return (
      // The spinner is centered on the screen.  
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }
  // Checks if the course state is null (no course found).
  if (!course) {
    return (
      <View style={styles.centered}>
        <Text>Kurs nie znaleziony</Text>
      </View>
    );
  }
  // Returns the JSX that defines the user interface of the course detail screen. 
  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.courseName}>{course.name}</Text>

        <View style={styles.tagContainer}>
           {/* Checks if the course has a level property and displays it in a styled tag.*/}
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

        <Text style={styles.coursePrice}>{course.price} zł</Text>

        {course.description && (
          <Text style={styles.courseDescription}>{course.description}</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    margin: 16,
    borderRadius: 12,
  },
  courseName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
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
  coursePrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6366f1',
    marginBottom: 12,
  },
  courseDescription: {
    fontSize: 16,
    color: '#475569',
    lineHeight: 24,
  },
});

export default CourseDetailScreen;