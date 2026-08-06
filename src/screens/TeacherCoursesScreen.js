import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCourses } from '../services/api';

const API_URL = 'http://10.0.2.2:3000/api/v1';

const TeacherCoursesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  // Collect all course data in a single state object for easier management
  const [newCourse, setNewCourse] = useState({
    name: '',
    description: '',
    level: '',
    category: '',
    price: '',
    duration: '',
    max_students: '',
  });
  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const categories = ['Programming', 'Languages', 'Business', 'Design', 'Marketing'];

  // useEffect hook to fetch teacher data when the component is mounted. It calls the fetchTeacherData function.
  useEffect(() => {
    // Fetch teacher data when the component is mounted
    fetchCourses();
  }, []);

  // Function to fetch courses from the API. It sets the loading state to true, calls the getCourses function, filters the courses for the teacher with ID 4, and updates the courses state. It also handles errors and sets the loading state to false when done.
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await getCourses();
      // Filter the courses to get only those that belong to the teacher based on the teacher's ID
      const teacherCourses = data.filter(c => c.teacher_id === teacherId);
      setCourses(teacherCourses);
    } catch (error) {
      //console.error('Błąd pobierania kursów:', error);
    } finally {
      setLoading(false);
    }
  };
  // Function to handle viewing course details. It shows an alert with the course information when the "Zobacz" button is pressed.
  const handleViewCourse = (course) => {
    Alert.alert(
      '📚 ' + course.name,
      `Poziom: ${course.level || 'Brak'}\nKategoria: ${course.category || 'Brak'}\nCena: ${course.price || 0} zł\nCzas trwania: ${course.duration || 0} h\nMax studentów: ${course.max_students || 0}\n\nOpis: ${course.description || 'Brak opisu'}`,
      [{ text: 'OK' }]
    );
  };
  // Function to handle editing a course.
  const handleEditCourse = (course) => {
    // It sets the editingCourse state to the selected course
    setEditingCourse(course);
    // It populates the newCourse state with the selected course's data, ensuring that all fields are filled with either the course's data or default values. 
    setNewCourse({
      name: course.name || '',
      description: course.description || '',
      level: course.level || '',
      category: course.category || '',
      price: course.price ? String(course.price) : '',
      duration: course.duration ? String(course.duration) : '',
      max_students: course.max_students ? String(course.max_students) : '',
    });
    setModalVisible(true);
  };
  // Function to handle deleting a course. It shows a confirmation alert when the "Usuń" button is pressed. 
  // If the user confirms, it sends a DELETE request to the API to remove the course and refreshes the course list.
  const handleDeleteCourse = (course) => {
    Alert.alert(
      '⚠️ Usuń kurs',
      `Czy na pewno chcesz usunąć kurs "${course.name}"?`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { 
          text: 'Usuń', 
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': token ? `Bearer ${token}` : '',
              };

              const response = await fetch(`${API_URL}/courses/${course.id}`, {
                method: 'DELETE',
                headers: headers,
              });

              if (response.ok) {
                Alert.alert('✅ Sukces', 'Kurs został usunięty');
                fetchCourses();
              } else {
                Alert.alert('❌ Błąd', 'Nie udało się usunąć kursu');
              }
            } catch (error) {
              Alert.alert('❌ Błąd', 'Błąd połączenia z serwerem');
            }
          }
        }
      ]
    );
  };
  // Function to handle saving a course (either creating a new one or updating an existing one). 
  // It validates the input fields, sends a POST or PUT request to the API, and updates the course list upon success. 
  // It also handles errors and displays appropriate alerts.
  const handleSaveCourse = async () => {
    if (!newCourse.name.trim()) {
      Alert.alert('Błąd', 'Nazwa kursu jest wymagana');
      return;
    }
    if (!newCourse.price || parseFloat(newCourse.price) <= 0) {
      Alert.alert('Błąd', 'Cena musi być większa niż 0');
      return;
    }

    try {
      setFormLoading(true);
      const token = await AsyncStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      };

      const courseData = {
        course: {
          name: newCourse.name,
          description: newCourse.description || '',
          level: newCourse.level || 'Beginner',
          category: newCourse.category || 'Languages',
          price: parseFloat(newCourse.price),
          duration: parseInt(newCourse.duration) || 0,
          max_students: parseInt(newCourse.max_students) || 10,
          teacher_id: 4,
          school_id: 1,
        }
      };

      let response;
      if (editingCourse) {
        response = await fetch(`${API_URL}/courses/${editingCourse.id}`, {
          method: 'PUT',
          headers: headers,
          body: JSON.stringify(courseData),
        });
      } else {
        response = await fetch(`${API_URL}/courses`, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify(courseData),
        });
      }

      if (response.ok) {
        Alert.alert('✅ Sukces', editingCourse ? 'Kurs został zaktualizowany' : 'Kurs został utworzony');
        setModalVisible(false);
        setEditingCourse(null);
        setNewCourse({
          name: '',
          description: '',
          level: '',
          category: '',
          price: '',
          duration: '',
          max_students: '',
        });
        fetchCourses();
      } else {
        const error = await response.json();
        Alert.alert('❌ Błąd', error.message || 'Nie udało się zapisać kursu');
      }
    } catch (error) {
      Alert.alert('❌ Błąd', 'Błąd połączenia z serwerem');
    } finally {
      setFormLoading(false);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingCourse(null);
    setNewCourse({
      name: '',
      description: '',
      level: '',
      category: '',
      price: '',
      duration: '',
      max_students: '',
    });
  };

  const renderCourseItem = ({ item }) => (
    <View style={styles.courseCard}>
      <Text style={styles.courseName}>{item.name}</Text>
      <Text style={styles.courseLevel}>{item.level || 'Beginner'}</Text>
      <Text style={styles.coursePrice}>{item.price || 0} zł</Text>
      <Text style={styles.courseDescription} numberOfLines={2}>
        {item.description || 'Brak opisu'}
      </Text>
      
      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => handleViewCourse(item)}
        >
          <Text style={styles.actionButtonText}>Zobacz</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditCourse(item)}
        >
          <Text style={styles.actionButtonText}>Edytuj</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteCourse(item)}
        >
          <Text style={styles.actionButtonText}>Usuń</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // 🔹 SPRAWDZENIE ŁADOWANIA – DOPIERO PO WSZYSTKICH HOOKACH
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // 🔹 RENDER – DOPIERO PO SPRAWDZENIU ŁADOWANIA
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📚 Moje kursy</Text>
        <Text style={styles.headerSubtitle}>Kursy, które prowadzisz</Text>
      </View>

      <TouchableOpacity 
        style={styles.newCourseButton} 
        onPress={() => {
          setEditingCourse(null);
          setNewCourse({
            name: '',
            description: '',
            level: '',
            category: '',
            price: '',
            duration: '',
            max_students: '',
          });
          setModalVisible(true);
        }}
      >
        <Text style={styles.newCourseButtonText}>+ Nowy kurs</Text>
      </TouchableOpacity>

      <FlatList
        data={courses}
        renderItem={renderCourseItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nie masz jeszcze żadnych kursów</Text>
        }
      />

      {/* MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>
              {editingCourse ? '✏️ Edytuj kurs' : '📚 Nowy kurs'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {editingCourse ? 'Zaktualizuj dane kursu' : 'Utwórz nowy kurs dla swoich studentów'}
            </Text>

            <Text style={styles.inputLabel}>Nazwa kursu *</Text>
            <TextInput
              style={styles.input}
              placeholder="np. Ruby on Rails - Podstawy"
              value={newCourse.name}
              onChangeText={(text) => setNewCourse({...newCourse, name: text})}
            />

            <Text style={styles.inputLabel}>Opis</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Opisz czego nauczy się student..."
              value={newCourse.description}
              onChangeText={(text) => setNewCourse({...newCourse, description: text})}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.inputLabel}>Poziom</Text>
            <View style={styles.pickerContainer}>
              {levels.map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.pickerOption,
                    newCourse.level === level && styles.pickerOptionActive,
                  ]}
                  onPress={() => setNewCourse({...newCourse, level: level})}
                >
                  <Text style={[
                    styles.pickerOptionText,
                    newCourse.level === level && styles.pickerOptionTextActive,
                  ]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Kategoria</Text>
            <View style={styles.pickerContainer}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.pickerOption,
                    newCourse.category === cat && styles.pickerOptionActive,
                  ]}
                  onPress={() => setNewCourse({...newCourse, category: cat})}
                >
                  <Text style={[
                    styles.pickerOptionText,
                    newCourse.category === cat && styles.pickerOptionTextActive,
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Cena (zł)</Text>
            <TextInput
              style={styles.input}
              placeholder="299.99"
              value={newCourse.price}
              onChangeText={(text) => setNewCourse({...newCourse, price: text})}
              keyboardType="decimal-pad"
            />

            <Text style={styles.inputLabel}>Czas trwania (h)</Text>
            <TextInput
              style={styles.input}
              placeholder="20"
              value={newCourse.duration}
              onChangeText={(text) => setNewCourse({...newCourse, duration: text})}
              keyboardType="number-pad"
            />

            <Text style={styles.inputLabel}>Max studentów</Text>
            <TextInput
              style={styles.input}
              placeholder="15"
              value={newCourse.max_students}
              onChangeText={(text) => setNewCourse({...newCourse, max_students: text})}
              keyboardType="number-pad"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeModal}
                disabled={formLoading}
              >
                <Text style={styles.cancelButtonText}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.createButton]}
                onPress={handleSaveCourse}
                disabled={formLoading}
              >
                <Text style={styles.createButtonText}>
                  {formLoading ? 'Zapisywanie...' : editingCourse ? 'Zaktualizuj' : 'Utwórz kurs'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  newCourseButton: {
    backgroundColor: '#6366f1',
    margin: 16,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  newCourseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  courseCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  courseName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  courseLevel: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  coursePrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6366f1',
    marginTop: 4,
  },
  courseDescription: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  viewButton: {
    backgroundColor: '#6366f1',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 40,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    maxHeight: '90%',
    width: '100%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8fafc',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerOption: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 4,
  },
  pickerOptionActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#64748b',
  },
  pickerOptionTextActive: {
    color: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: '#6366f1',
    marginLeft: 8,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TeacherCoursesScreen;