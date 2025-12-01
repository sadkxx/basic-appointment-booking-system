// 🔥 Firebase Data Functions - Mock data yerine Firebase kullanıyor

import { db } from "./firebase"
import { collection, doc, getDoc, getDocs, query, where, addDoc, Timestamp } from "firebase/firestore"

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
  availableDates: string[]
  availableTimeSlots: string[]
}

export interface Appointment {
  id: string
  userId: string
  doctorId: string
  date: string
  time: string
  hospitalName: string
  departmentName: string
  doctorName: string
  createdAt: string
}

// Hastaneleri getir
export async function getHospitals(): Promise<Hospital[]> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı. Lütfen .env.local dosyasını kontrol edin.")
    }
    const snapshot = await getDocs(collection(db, "hospitals"))
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Hospital[]
  } catch (error) {
    console.error("Hastaneler yüklenirken hata:", error)
    return []
  }
}

// ID'ye göre hastane getir
export async function getHospitalById(id: string): Promise<Hospital | undefined> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const docRef = doc(db, "hospitals", id)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Hospital
    }
    return undefined
  } catch (error) {
    console.error("Hastane yüklenirken hata:", error)
    return undefined
  }
}

// Hastaneye göre bölümleri getir
export async function getDepartmentsByHospitalId(hospitalId: string): Promise<Department[]> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const q = query(collection(db, "departments"), where("hospitalId", "==", hospitalId))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Department[]
  } catch (error) {
    console.error("Bölümler yüklenirken hata:", error)
    return []
  }
}

// ID'ye göre bölüm getir
export async function getDepartmentById(id: string): Promise<Department | undefined> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const docRef = doc(db, "departments", id)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Department
    }
    return undefined
  } catch (error) {
    console.error("Bölüm yüklenirken hata:", error)
    return undefined
  }
}

// Bölüme göre doktorları getir
export async function getDoctorsByDepartmentId(departmentId: string): Promise<Doctor[]> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const q = query(collection(db, "doctors"), where("departmentId", "==", departmentId))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Doctor[]
  } catch (error) {
    console.error("Doktorlar yüklenirken hata:", error)
    return []
  }
}

// ID'ye göre doktor getir
export async function getDoctorById(id: string): Promise<Doctor | undefined> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const docRef = doc(db, "doctors", id)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Doctor
    }
    return undefined
  } catch (error) {
    console.error("Doktor yüklenirken hata:", error)
    return undefined
  }
}

// Belirli bir doktor, tarih ve saatte randevu dolu mu kontrol et
export async function checkAppointmentAvailability(doctorId: string, date: string, time: string): Promise<boolean> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    
    // Aynı doktor, tarih ve saatte randevu var mı kontrol et
    const q = query(
      collection(db, "appointments"),
      where("doctorId", "==", doctorId),
      where("date", "==", date),
      where("time", "==", time)
    )
    const snapshot = await getDocs(q)
    
    // Eğer hiç randevu yoksa müsait (true döner)
    return snapshot.empty
  } catch (error) {
    console.error("Randevu kontrolü yapılırken hata:", error)
    // Hata durumunda güvenli tarafta kal, müsait değil kabul et
    return false
  }
}

// Doktorun belirli bir tarih için dolu saatlerini getir
export async function getBookedTimeSlots(doctorId: string, date: string): Promise<string[]> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    
    const q = query(
      collection(db, "appointments"),
      where("doctorId", "==", doctorId),
      where("date", "==", date)
    )
    const snapshot = await getDocs(q)
    
    return snapshot.docs.map((doc) => doc.data().time as string)
  } catch (error) {
    console.error("Dolu saatler yüklenirken hata:", error)
    return []
  }
}

// Randevu oluştur
export async function createAppointment(appointment: Omit<Appointment, "id" | "createdAt">): Promise<Appointment> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    
    // Randevu dolu mu kontrol et
    const isAvailable = await checkAppointmentAvailability(
      appointment.doctorId,
      appointment.date,
      appointment.time
    )
    
    if (!isAvailable) {
      throw new Error("Bu tarih ve saatte randevu zaten dolu. Lütfen başka bir saat seçin.")
    }
    
    const docRef = await addDoc(collection(db, "appointments"), {
      ...appointment,
      createdAt: Timestamp.now(),
    })
    
    return {
      id: docRef.id,
      ...appointment,
      createdAt: new Date().toISOString(),
    }
  } catch (error) {
    console.error("Randevu oluşturulurken hata:", error)
    throw error
  }
}

// Kullanıcıya özel randevuları getir
export async function getAppointmentsByUserId(userId: string): Promise<Appointment[]> {
  try {
    if (!db) {
      throw new Error("Firebase bağlantısı kurulamadı")
    }
    const q = query(collection(db, "appointments"), where("userId", "==", userId))
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
      }
    }) as Appointment[]
  } catch (error) {
    console.error("Randevular yüklenirken hata:", error)
    return []
  }
}

