/**
 * Firestore'a mock veriyi aktaran script
 * 
 * Kullanım:
 * npm run seed:firestore
 * 
 * Veya direkt:
 * npx tsx scripts/seed-firestore.ts
 */

import { config } from 'dotenv'
import { resolve } from 'path'

// .env.local dosyasını yükle
config({ path: resolve(process.cwd(), '.env.local') })

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, writeBatch, getDocs } from 'firebase/firestore'
import {
  mockHospitals,
  mockDepartments,
  mockDoctors,
  mockUsers,
} from '../lib/mock-data'

// Firebase config - .env.local'den alınacak
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

async function seedFirestore() {
  console.log('🚀 Firestore seed işlemi başlatılıyor...\n')

  // Config kontrolü
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    console.error('❌ Hata: Firebase config bulunamadı!')
    console.error('💡 .env.local dosyasını kontrol edin.')
    process.exit(1)
  }

  try {
    // Firebase'i başlat
    const app = initializeApp(firebaseConfig)
    const db = getFirestore(app)
    
    console.log('✅ Firebase bağlantısı başarılı!')
    console.log(`📋 Project ID: ${firebaseConfig.projectId}\n`)

    // Batch işlemleri için
    let batch = writeBatch(db)
    let batchCount = 0
    const BATCH_LIMIT = 500 // Firestore batch limit

    // 0. Kullanıcıları ekle (eğer yoksa)
    console.log('📦 Kullanıcılar kontrol ediliyor...')
    const usersSnapshot = await getDocs(collection(db, "users"))
    if (usersSnapshot.empty) {
      console.log('📦 Kullanıcılar ekleniyor...')
      for (const user of mockUsers) {
        const userRef = doc(collection(db, 'users'), user.id)
        batch.set(userRef, {
          email: user.email,
          name: user.name,
          password: user.password, // ⚠️ Production'da hash'lenmeli (bcrypt)
          role: "user", // Varsayılan role: "user", super-admin manuel olarak veritabanından "super-admin" yapılır
          createdAt: new Date().toISOString(),
        })
        batchCount++
        
        // Batch limit kontrolü
        if (batchCount >= BATCH_LIMIT - 10) {
          await batch.commit()
          batch = writeBatch(db)
          batchCount = 0
        }
      }
      if (batchCount > 0) {
        await batch.commit()
        batch = writeBatch(db)
        batchCount = 0
      }
      console.log(`  ✅ ${mockUsers.length} kullanıcı eklendi`)
      console.log(`  💡 Super admin yapmak için: Firebase Console'dan kullanıcının role alanını "super-admin" yapın`)
    } else {
      console.log(`  ℹ️  ${usersSnapshot.size} kullanıcı zaten mevcut, atlanıyor`)
    }

    // 1. Hastaneleri ekle
    console.log('📦 Hastaneler ekleniyor...')
    const hospitalIds: { [key: string]: string } = {}
    
    for (const hospital of mockHospitals) {
      const hospitalRef = doc(collection(db, 'hospitals'), hospital.id)
      batch.set(hospitalRef, {
        name: hospital.name,
        city: hospital.city,
        address: hospital.address,
      })
      hospitalIds[hospital.id] = hospital.id
      batchCount++
    }
    console.log(`  ✅ ${mockHospitals.length} hastane eklendi`)

    // Batch'i commit et (eğer limit'e yaklaşıldıysa)
    if (batchCount >= BATCH_LIMIT - 100) {
      await batch.commit()
      batchCount = 0
    }

    // 2. Bölümleri ekle
    console.log('📦 Bölümler ekleniyor...')
    const departmentIds: { [key: string]: string } = {}
    
    for (const department of mockDepartments) {
      const departmentRef = doc(collection(db, 'departments'), department.id)
      batch.set(departmentRef, {
        hospitalId: department.hospitalId,
        name: department.name,
        description: department.description,
      })
      departmentIds[department.id] = department.id
      batchCount++
    }
    console.log(`  ✅ ${mockDepartments.length} bölüm eklendi`)

    // Batch'i commit et
    if (batchCount >= BATCH_LIMIT - 100) {
      await batch.commit()
      batchCount = 0
    }

    // 3. Doktorları ekle
    console.log('📦 Doktorlar ekleniyor...')
    
    for (const doctor of mockDoctors) {
      const doctorRef = doc(collection(db, 'doctors'), doctor.id)
      batch.set(doctorRef, {
        departmentId: doctor.departmentId,
        name: doctor.name,
        specialization: doctor.specialization,
        availableDates: doctor.availableDates,
        availableTimeSlots: doctor.availableTimeSlots, // Saat dilimleri
      })
      batchCount++
    }
    console.log(`  ✅ ${mockDoctors.length} doktor eklendi`)

    // Son batch'i commit et
    await batch.commit()

    console.log('\n🎉 Tüm veriler başarıyla Firestore\'a aktarıldı!')
    console.log('\n📊 Özet:')
    console.log(`  - ${usersSnapshot.empty ? mockUsers.length : usersSnapshot.size} kullanıcı`)
    console.log(`  - ${mockHospitals.length} hastane`)
    console.log(`  - ${mockDepartments.length} bölüm`)
    console.log(`  - ${mockDoctors.length} doktor`)
    console.log('\n💡 Önemli Notlar:')
    console.log('  1. Super admin yapmak için: Firebase Console → users koleksiyonu → Kullanıcının role alanını "super-admin" yapın')
    console.log('  2. Şifreler şu anda plain text (production\'da hash\'lenmeli)')
    console.log('\n✅ Seed işlemi tamamlandı!')

    process.exit(0)
  } catch (error: any) {
    console.error('\n❌ Hata oluştu:')
    console.error(error.message)
    console.error('\n🔍 Kontrol edin:')
    console.error('  1. Firebase config doğru mu?')
    console.error('  2. Firestore Database oluşturuldu mu?')
    console.error('  3. Security Rules yazma izni veriyor mu?')
    process.exit(1)
  }
}

// Script'i çalıştır
seedFirestore()

