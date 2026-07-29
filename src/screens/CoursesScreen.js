// Imports Reacts, useState hook for managing state in the component and useEffect hook for performing side effects in the component.
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
// Imports the getCourses function from the api.js file, which is used to fetch the list of courses from the backend.
import { getCourses } from '../services/api';

// Defines a helper function to format the price of a course.
const formatPrice = (price) => {
  if (!price) return '0,00 zł';
  return parseFloat(price).toFixed(2).replace('.', ',') + ' zł';
};

const CoursesScreen = ({ navigation }) => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('Wszystkie');
  const [selectedCategory, setSelectedCategory] = useState('Wszystkie');

  // 🔹 LISTA DOSTĘPNYCH POZIOMÓW I KATEGORII
  const levels = ['Wszystkie', 'Beginner', 'Intermediate', 'Advanced'];
  const categories = ['Wszystkie', 'Programming', 'Languages', 'Business', 'Design', 'Marketing'];

  // 🔹 POBIERANIE KURSÓW Z API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getCourses();
        setCourses(data);
        setFilteredCourses(data);
      } catch (error) {
        console.error('Błąd pobierania kursów:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // 🔹 FILTROWANIE KURSÓW
  useEffect(() => {
    let filtered = [...courses];

    // Filtrowanie po wyszukiwaniu (nazwa)
    if (searchQuery.trim()) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filtrowanie po poziomie
    if (selectedLevel !== 'Wszystkie') {
      filtered = filtered.filter(c => c.level === selectedLevel);
    }

    // Filtrowanie po kategorii
    if (selectedCategory !== 'Wszystkie') {
      filtered = filtered.filter(c => c.category === selectedCategory);
    }

    setFilteredCourses(filtered);
  }, [courses, searchQuery, selectedLevel, selectedCategory]);

  // 🔹 RENDEROWANIE POJEDYNCZEGO KURSU
  const renderCourseItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.card}>
        <Text style={styles.courseName}>{item.name}</Text>

        <View style={styles.tagContainer}>
          {item.level && (
            <View style={[styles.tag, styles.levelTag]}>
              <Text style={styles.tagText}>{item.level}</Text>
            </View>
          )}
          {item.category && (
            <View style={[styles.tag, styles.categoryTag]}>
              <Text style={styles.tagText}>{item.category}</Text>
            </View>
          )}
        </View>

        {/* Opis kursu – tylko pierwsza linia */}
        {item.description && (
          <Text style={styles.courseDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.coursePrice}>{formatPrice(item.price)}</Text>
          <View style={styles.detailsButton}>
            <Text style={styles.detailsButtonText}>Szczegóły →</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔹 NAGŁÓWEK */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📚 Wszystkie kursy</Text>
        <Text style={styles.headerSubtitle}>Znajdź idealny kurs dla siebie</Text>
      </View>

      {/* 🔹 WYSZUKIWARKA */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Szukaj kursu..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* 🔹 FILTRY – POZIOM */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Poziom:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {levels.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.filterChip,
                selectedLevel === level && styles.filterChipActive,
              ]}
              onPress={() => setSelectedLevel(level)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedLevel === level && styles.filterChipTextActive,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 🔹 FILTRY – KATEGORIA */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Kategoria:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterChip,
                selectedCategory === category && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedCategory === category && styles.filterChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 🔹 LICZBA WYNIKÓW */}
      <Text style={styles.resultsCount}>
        Znaleziono {filteredCourses.length} kursów
      </Text>

      {/* 🔹 LISTA KURSÓW */}
      <FlatList
        data={filteredCourses}
        renderItem={renderCourseItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Brak kursów spełniających kryteria</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 🔹 NAGŁÓWEK
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: 'white',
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

  // 🔹 WYSZUKIWARKA
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },

  // 🔹 FILTRY
  filterSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 6,
  },
  filterScroll: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  filterChipText: {
    fontSize: 14,
    color: '#64748b',
  },
  filterChipTextActive: {
    color: 'white',
  },

  // 🔹 LICZBA WYNIKÓW
  resultsCount: {
    fontSize: 14,
    color: '#64748b',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },

  // 🔹 LISTA KURSÓW
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },

  // 🔹 KARTA KURSU (TWÓJ ORYGINALNY STYL)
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
  courseDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coursePrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  detailsButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  detailsButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
  },
});

export default CoursesScreen;