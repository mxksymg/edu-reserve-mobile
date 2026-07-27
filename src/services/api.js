import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:3000/api/v1';


const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};


export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    if (response.ok) {
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      return { success: true, user: data.user };
    } else {
      return { success: false, error: data.error || 'Błąd logowania' };
    }
  } catch (error) {
    return { success: false, error: 'Błąd połączenia z serwerem' };
  }
};


export const logout = async () => {
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('user');
};


export const getCourses = async () => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/courses`, {
      method: 'GET',
      headers: headers,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Błąd pobierania kursów:', error);
    return [];
  }
};


export const getScheduleForCourse = async (courseId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/schedules?course_id=${courseId}`, {
      method: 'GET',
      headers: headers,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📚 Surowe dane harmonogramu:', data);
    
   
    const courseResponse = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'GET',
      headers: headers,
    });
    
    const course = courseResponse.ok ? await courseResponse.json() : { name: 'Zajęcia' };
    
  
    const weekdays = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
    
    return data.map(item => ({
      ...item,
      course: course,
      weekday_name: weekdays[item.weekday] || 'Brak daty',

      date: item.date ? item.date.split('T')[0] : null,
      start_time: item.start_time ? item.start_time.slice(11, 16) : '--:--',
      end_time: item.end_time ? item.end_time.slice(11, 16) : '--:--',
    }));
  } catch (error) {
    console.error('Błąd pobierania harmonogramu:', error);
    return [];
  }
};


export const getUserReservations = async (userId) => {
  try {
    const headers = await getAuthHeaders();
    
    const response = await fetch(`${API_URL}/reservations?user_id=${userId}`, {
      method: 'GET',
      headers: headers,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data || data.length === 0) {
      return [];
    }
    
    const weekdays = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
    
    const statusMap = {
      'confirmed': '✅ Potwierdzona',
      'pending': '⏳ Oczekująca',
      'cancelled': '❌ Anulowana',
    };
    
    const formattedReservations = await Promise.all(
      data.map(async (item) => {
        try {
          const scheduleResponse = await fetch(`${API_URL}/schedules/${item.schedule_id}`, {
            method: 'GET',
            headers: headers,
          });
          
          if (!scheduleResponse.ok) {
            return {
              id: item.id,
              course_name: 'Kurs (brak harmonogramu)',
              weekday: 0,
              weekday_name: 'Brak daty',
              date: null,
              start_time: '--:--',
              end_time: '--:--',
              room: 'brak sali',
              status: item.status || 'pending',
              status_label: statusMap[item.status] || '⏳ Oczekująca',
            };
          }
          
          const schedule = await scheduleResponse.json();
          
          let courseName = 'Kurs';
          if (schedule.course_id) {
            try {
              const courseResponse = await fetch(`${API_URL}/courses/${schedule.course_id}`, {
                method: 'GET',
                headers: headers,
              });
              if (courseResponse.ok) {
                const course = await courseResponse.json();
                courseName = course.name || 'Kurs';
              }
            } catch (e) {
              console.warn('⚠️ Błąd pobierania kursu:', e);
            }
          }
          
          return {
            id: item.id,
            course_name: courseName,
            weekday: schedule.weekday !== undefined ? schedule.weekday : 0,
            weekday_name: weekdays[schedule.weekday] || 'Brak daty',
            date: schedule.date || null,
            start_time: schedule.start_time ? schedule.start_time.slice(11, 16) : '--:--',
            end_time: schedule.end_time ? schedule.end_time.slice(11, 16) : '--:--',
            room: schedule.room || 'brak sali',
            status: item.status || 'pending',
            status_label: statusMap[item.status] || '⏳ Oczekująca',
          };
        } catch (error) {
          console.error('Błąd pobierania harmonogramu:', error);
          return {
            id: item.id,
            course_name: 'Kurs (błąd)',
            weekday: 0,
            weekday_name: 'Brak daty',
            date: null,
            start_time: '--:--',
            end_time: '--:--',
            room: 'brak sali',
            status: item.status || 'pending',
            status_label: statusMap[item.status] || '⏳ Oczekująca',
          };
        }
      })
    );
    
    return formattedReservations;
  } catch (error) {
    console.error('❌ Błąd pobierania rezerwacji:', error);
    return [];
  }
};

export const getDashboardStats = async (userId) => {
  try {
    alert('1️⃣ Pobieranie statystyk dla userId: ' + userId);
    
    const headers = await getAuthHeaders();
    alert('2️⃣ Nagłówki OK');
    
    const reservationsResponse = await fetch(`${API_URL}/reservations?user_id=${userId}`, {
      method: 'GET',
      headers: headers,
    });
    
    alert('3️⃣ Status odpowiedzi: ' + reservationsResponse.status);
    
    if (!reservationsResponse.ok) {
      alert('❌ Błąd odpowiedzi: ' + reservationsResponse.status);
      return {
        totalReservations: 0,
        todayReservations: 0,
        completedReservations: 0,
        totalSpent: 0,
      };
    }
    
    const reservations = await reservationsResponse.json();
    alert('4️⃣ Liczba rezerwacji: ' + reservations.length);
    
    const today = new Date().toISOString().split('T')[0];
    let todayReservations = 0;
    let totalSpent = 0;
    
    const completedReservations = reservations.filter(r => {
      return r.date && r.date < today;
    }).length;
    
    for (const reservation of reservations) {
      alert('5️⃣ Przetwarzanie rezerwacji ID: ' + reservation.id);
      
      try {
        const scheduleResponse = await fetch(`${API_URL}/schedules/${reservation.schedule_id}`, {
          method: 'GET',
          headers: headers,
        });
        
        if (scheduleResponse.ok) {
          const schedule = await scheduleResponse.json();
          alert('6️⃣ Harmonogram dla rezerwacji ' + reservation.id + ' – data: ' + schedule.date);
          
          if (schedule.date === today) {
            todayReservations++;
          }
          
          if (schedule.course_id) {
            const courseResponse = await fetch(`${API_URL}/courses/${schedule.course_id}`, {
              method: 'GET',
              headers: headers,
            });
            if (courseResponse.ok) {
              const course = await courseResponse.json();
              const price = parseFloat(course.price) || 0;
              totalSpent += price;
              alert('7️⃣ Cena kursu: ' + price + ' – suma: ' + totalSpent);
            }
          }
        }
      } catch (e) {
        alert('⚠️ Błąd dla rezerwacji ' + reservation.id + ': ' + e.message);
      }
    }
    
    alert('✅ Gotowe! Rezerwacje: ' + reservations.length + ', Dzisiaj: ' + todayReservations + ', Wydano: ' + totalSpent + ', Ukończone: ' + completedReservations);
    
    return {
      totalReservations: reservations.length || 0,
      todayReservations: todayReservations,
      completedReservations: completedReservations,
      totalSpent: totalSpent,
    };
  } catch (error) {
    alert('❌ Błąd w getDashboardStats: ' + error.message);
    console.error('❌ Błąd pobierania statystyk:', error);
    return {
      totalReservations: 0,
      todayReservations: 0,
      completedReservations: 0,
      totalSpent: 0,
    };
  }
};

export const getCurrentUser = async () => {
  try {
    const userJson = await AsyncStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Błąd pobierania użytkownika:', error);
    return null;
  }
};

export const getCurrentUserId = async () => {
  const user = await getCurrentUser();
  return user?.id || null;
};

export const createReservation = async (scheduleId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/reservations`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ reservation: { schedule_id: scheduleId } }),
    });
    
    return await response.json();
  } catch (error) {
    console.error('Błąd tworzenia rezerwacji:', error);
    return { error: 'Błąd połączenia' };
  }
};