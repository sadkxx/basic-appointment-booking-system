// 🔴 MOCK DATA - Veritabanına bağlanırken bu dosyayı silinecek ve API çağrıları kullanılacak

export interface User {
  id: string
  email: string
  name: string
  password: string // Gerçek uygulamada hash'lenmeli
}

export interface Hospital {
  id: string
  name: string
  city: string
  address: string
}

export interface Department {
  id: string
  hospitalId: string
  name: string
  description: string
}

export interface Doctor {
  id: string
  departmentId: string
  name: string
  specialization: string
  availableDates: string[] // YYYY-MM-DD format
  availableTimeSlots: string[] // HH:MM format (örn: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"])
}

export interface Appointment {
  id: string
  userId: string
  doctorId: string
  date: string // YYYY-MM-DD format
  time: string // HH:MM format
  hospitalName: string
  departmentName: string
  doctorName: string
  createdAt: string
}

// 🔴 MOCK USERS DATA
export const mockUsers: User[] = [
  { id: "1", email: "user@example.com", name: "Ahmet Yılmaz", password: "123456" },
  { id: "2", email: "test@example.com", name: "Ayşe Kaya", password: "123456" },
]

// 🔴 MOCK HOSPITALS DATA
export const mockHospitals: Hospital[] = [
  { id: "1", name: "Acibadem Hastanesi", city: "İstanbul", address: "Maslak, İstanbul" },
  { id: "2", name: "Liv Hospital", city: "Ankara", address: "Çankaya, Ankara" },
  { id: "3", name: "Memorial Hastanesi", city: "İzmir", address: "Alsancak, İzmir" },
]

// 🔴 MOCK DEPARTMENTS DATA
export const mockDepartments: Department[] = [
  { id: "1", hospitalId: "1", name: "Kardiyoloji", description: "Kalp ve Damar Hastalıkları" },
  { id: "2", hospitalId: "1", name: "Nöroloji", description: "Beyin ve Sinir Hastalıkları" },
  { id: "3", hospitalId: "1", name: "Ortopedi", description: "Kemik ve Eklem Hastalıkları" },
  { id: "4", hospitalId: "2", name: "Kardiyoloji", description: "Kalp ve Damar Hastalıkları" },
  { id: "5", hospitalId: "2", name: "Radyoloji", description: "Görüntüleme Hizmetleri" },
  { id: "6", hospitalId: "3", name: "Plastik Cerrahi", description: "Estetik ve Onarıcı Cerrahiye" },
  { id: "7", hospitalId: "3", name: "Göz Hastalıkları", description: "Göz Sağlığı Hizmetleri" },
]

// 🔴 MOCK DOCTORS DATA
export const mockDoctors: Doctor[] = [
  {
    id: "1",
    departmentId: "1",
    name: "Dr. Mehmet Özkan",
    specialization: "Kardiyolog",
    availableDates: ["2025-12-05", "2025-12-10", "2025-12-12", "2025-12-15"],
    availableTimeSlots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "2",
    departmentId: "1",
    name: "Dr. Zeynep Demir",
    specialization: "Kardiyolog",
    availableDates: ["2025-12-06", "2025-12-11", "2025-12-13", "2025-12-16"],
    availableTimeSlots: ["09:30", "10:30", "11:30", "14:30", "15:30", "16:30"],
  },
  {
    id: "3",
    departmentId: "2",
    name: "Dr. Ali Yağmur",
    specialization: "Nörolog",
    availableDates: ["2025-12-04", "2025-12-08", "2025-12-14", "2025-12-18"],
    availableTimeSlots: ["08:00", "09:00", "10:00", "13:00", "14:00", "15:00"],
  },
  {
    id: "4",
    departmentId: "2",
    name: "Dr. Seda Açık",
    specialization: "Nörolog",
    availableDates: ["2025-12-05", "2025-12-09", "2025-12-15", "2025-12-19"],
    availableTimeSlots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "5",
    departmentId: "3",
    name: "Dr. Kerem Kaya",
    specialization: "Ortopedist",
    availableDates: ["2025-12-07", "2025-12-10", "2025-12-16", "2025-12-20"],
    availableTimeSlots: ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "6",
    departmentId: "4",
    name: "Dr. Fatih Sonmez",
    specialization: "Kardiyolog",
    availableDates: ["2025-12-06", "2025-12-12", "2025-12-17", "2025-12-21"],
    availableTimeSlots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "7",
    departmentId: "5",
    name: "Dr. Hülya Arslan",
    specialization: "Radyolog",
    availableDates: ["2025-12-05", "2025-12-11", "2025-12-14", "2025-12-22"],
    availableTimeSlots: ["08:00", "09:00", "10:00", "13:00", "14:00", "15:00"],
  },
  {
    id: "8",
    departmentId: "6",
    name: "Dr. Murat Çelik",
    specialization: "Plastik Cerrah",
    availableDates: ["2025-12-08", "2025-12-13", "2025-12-18", "2025-12-23"],
    availableTimeSlots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "9",
    departmentId: "7",
    name: "Dr. Seda Gözde",
    specialization: "Göz Doktoru",
    availableDates: ["2025-12-09", "2025-12-14", "2025-12-19", "2025-12-24"],
    availableTimeSlots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
  },
]

// 🔴 MOCK APPOINTMENTS DATA (kullanıcı geçmiş randevuları)
export const mockAppointments: Appointment[] = []

// Helper functions
export function getUserByEmail(email: string): User | undefined {
  return mockUsers.find((u) => u.email === email)
}

export function getHospitalById(id: string): Hospital | undefined {
  return mockHospitals.find((h) => h.id === id)
}

export function getDepartmentsByHospitalId(hospitalId: string): Department[] {
  return mockDepartments.filter((d) => d.hospitalId === hospitalId)
}

export function getDoctorsByDepartmentId(departmentId: string): Doctor[] {
  return mockDoctors.filter((d) => d.departmentId === departmentId)
}

export function getDoctorById(id: string): Doctor | undefined {
  return mockDoctors.find((d) => d.id === id)
}

export function getDepartmentById(id: string): Department | undefined {
  return mockDepartments.find((d) => d.id === id)
}

// 🔴 MOCK FUNCTION - Randevu kaydetme (Firebase'e geçişte bu fonksiyon Firebase'e kayıt yapacak)
export function createAppointment(appointment: Omit<Appointment, "id" | "createdAt">): Appointment {
  const newAppointment: Appointment = {
    ...appointment,
    id: `appt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  }
  mockAppointments.push(newAppointment)
  return newAppointment
}

// 🔴 MOCK FUNCTION - Kullanıcıya özel randevuları getir (Firebase'e geçişte bu fonksiyon Firebase'den çekecek)
export function getAppointmentsByUserId(userId: string): Appointment[] {
  return mockAppointments.filter((a) => a.userId === userId)
}
