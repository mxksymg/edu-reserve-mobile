// Imports Reacts, useState hook for managing state in the component and useEffect hook for performing side effects in the component.
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  // Component for efficiently rendering a list of items.
  FlatList,
  StyleSheet,
  ActivityIndicator,
  // Component for handling touch events. It is used to make the course cards clickable.
  TouchableOpacity, 
} from 'react-native';
// Imports the getCourses function from the api.js file, which is used to fetch the list of courses from the backend.
import { getCourses } from '../services/api';

// Defines a helper function to format the price of a course. It takes a price as an argument and returns a string with the price formatted to two decimal places and the currency symbol. If the price is falsy (null, undefined, or 0), it returns '0.00 zł'.
const formatPrice = (price) => {
  // price ? - checks if the price is not null, undefined or 0. If is not, it formats the price to two decimal places and adds the currency symbol. If it is falsy ( : ), it returns '0.00 zł'.
  return price ? `${price.toFixed(2).replace('.', ',')} zł` : '0,00 zł';
};
 
// ({ navigation }) - destructures the navigation object from props. It is used to navigate to the CourseDetailScreen when a course is selected.
const CoursesScreen = ({ navigation }) => {
  // Creates a state for the courses list. It will hold the data fetched from the backend. useState([]) - initializes the state with an empty array.  
  const [courses, setCourses] = useState([]);
  // Creates a state for the loading indicator. It is used to show a spinner while the courses are being fetched.
  const [loading, setLoading] = useState(true);
  // Fetches the courses when the component is ready. The empty dependency array , []); means this effect runs only once after the initial render.
  useEffect(() => {
    // Defines an asynchronous function to fetch courses from the backend.
    const fetchCourses = async () => {
      // Calls the getCourses function from api.js to fetch the courses. It waits for the response before continuing.  
      const data = await getCourses();
      // Updates the courses state with the data fetched from the backend. This will trigger a re-render of the component to display the courses. 
      setCourses(data);
      // Sets the loading state to false, which will hide the spinner on the screen.
      setLoading(false);
    };
    // Calls the fetchCourses function to initiate the fetching of courses when the component is ready.
    fetchCourses();
  }, []);
  // Checks if the loading state is true.
  if (loading) {
    return ( 
      <View style={styles.centered}>
        {/* ActivityIndicator - shows a loading spinner while the courses are being fetched.*/} 
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Component for efficiently rendering a list of items. It takes the courses data and renders each course in a card format. */}
      <FlatList
        //* Array of courses to be displayed in the list.
        data={courses}
        // keyExtractor - component prop of FlatList. Function to extract a unique key for each item in the list. It uses the id of the course as the key. 
        // ={(item) => ...} - takes one argument (the item) and returns its unique key.
        // item.id.toString() - converts the course ID to a string.
        keyExtractor={(item) => item.id.toString()}
        // renderItem - component prop of FlatList. Function to render each item in the list.
        // ({ item }) - destructures the item from the object passed to the function. It represents a single course in the list.
        renderItem={({ item }) => (
          <TouchableOpacity
            // onPress - prop of TouchableOpacity. It defines what happens when the course card is pressed. 
            // It navigates to the CourseDetails screen and passes the courseId as a parameter.          
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
            // activeOpacity - prop of TouchableOpacity. It defines the opacity of the button when it is pressed. A lower value makes the button more transparent when pressed.
            activeOpacity={0.7}
          >  
            {/* Creates card for a course. */}
            <View style={styles.card}>
              {/* Shows name of the course */}
              <Text style={styles.courseName}>{item.name}</Text>
              {/* Creates a container which holds the tags for the course */}
              <View style={styles.tagContainer}>
              {/* If item.level exists, display it as a tag */}
              {item.level && (
                <View style={[styles.tag, styles.levelTag]}>
                  <Text style={styles.tagText}>{item.level}</Text>
                </View>
              )}
              {/* If item.category exists, display it as a tag */}
              {item.category && (
                <View style={[styles.tag, styles.categoryTag]}>
                  <Text style={styles.tagText}>{item.category}</Text>
                </View>
              )}
            </View>
            {/* Shows the price of the course */}
            <Text style={styles.coursePrice}>{item.price} zł</Text>
          </View> 
        </TouchableOpacity>  
      )}
      ListEmptyComponent={<Text style={styles.empty}>Brak kursów</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  courseName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 6,
  },
  // ✅ STYLE DLA TAGÓW (DODAJ TO!)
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
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  empty: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 40,
  },
});
// Exports the CoursesScreen component so it can be used in other parts of the application.
export default CoursesScreen;