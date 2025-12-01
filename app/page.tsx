"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"
import { RegisterForm } from "@/components/register-form"
import { HospitalSelector } from "@/components/hospital-selector"
import { DepartmentSelector } from "@/components/department-selector"
import { DoctorSelector } from "@/components/doctor-selector"
import { AppointmentBooking } from "@/components/appointment-booking"
import { AppointmentConfirmation } from "@/components/appointment-confirmation"
import { AppointmentsList } from "@/components/appointments-list"
import { ProfilePage } from "@/components/profile-page"
import { FirebaseTest } from "@/components/firebase-test"
import { AdminPanel } from "@/components/admin-panel"
// 🔥 Firebase Data Functions - Mock data yerine Firebase kullanıyor
import { getHospitalById, getDepartmentById, getDoctorById, createAppointment } from "@/lib/firebase-data"
import { Button } from "@/components/ui/button"
import { LogOut, Loader2, Home as HomeIcon, Calendar, User, Settings, Shield } from "lucide-react"

type Step = "login" | "register" | "home" | "hospital" | "department" | "doctor" | "booking" | "confirmation" | "list" | "profile" | "firebase-test" | "admin"

export default function AppointmentPage() {
  const { isLoggedIn, user, logout, isLoading, isAdmin } = useAuth()
  const [step, setStep] = useState<Step>("login")
  const [selectedHospitalId, setSelectedHospitalId] = useState("")
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("")
  const [selectedDoctorId, setSelectedDoctorId] = useState("")
  const [appointmentData, setAppointmentData] = useState<{
    hospitalName: string
    departmentName: string
    doctorName: string
    date: string
    time: string
  } | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Auth durumu yüklenirken loading göster
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-slate-600">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    if (step === "register") {
      return <RegisterForm onRegisterSuccess={() => setStep("login")} onBackToLogin={() => setStep("login")} />
    }
    return <LoginForm onLoginSuccess={() => setStep("home")} onShowRegister={() => setStep("register")} />
  }

  const handleLogout = () => {
    logout()
    setStep("login")
    setSelectedHospitalId("")
    setSelectedDepartmentId("")
    setSelectedDoctorId("")
    setAppointmentData(null)
  }

  const handleHospitalSelect = (hospitalId: string) => {
    setSelectedHospitalId(hospitalId)
    setStep("department")
  }

  const handleDepartmentSelect = (departmentId: string) => {
    setSelectedDepartmentId(departmentId)
    setStep("doctor")
  }

  const handleDoctorSelect = (doctorId: string) => {
    setSelectedDoctorId(doctorId)
    setStep("booking")
  }

  const handleAppointmentBooking = async (data: { doctorId: string; date: string; time: string }) => {
    if (!user) return

    setIsSaving(true)
    
    try {
      // Firebase'den bilgileri çek
      const [hospital, department, doctor] = await Promise.all([
        getHospitalById(selectedHospitalId),
        getDepartmentById(selectedDepartmentId),
        getDoctorById(data.doctorId),
      ])

      if (!hospital || !department || !doctor) {
        throw new Error("Randevu bilgileri eksik")
      }

      // Firebase'e randevuyu kaydet
      await createAppointment({
        userId: user.id,
        doctorId: data.doctorId,
        date: data.date,
        time: data.time,
        hospitalName: hospital.name,
        departmentName: department.name,
        doctorName: doctor.name,
      })

      setAppointmentData({
        hospitalName: hospital.name,
        departmentName: department.name,
        doctorName: doctor.name,
        date: data.date,
        time: data.time,
      })
      setStep("confirmation")
    } catch (error) {
      console.error("Randevu kaydedilirken hata:", error)
      alert("Randevu kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-blue-700">Sağlık Randevu</h1>
              <p className="text-xs text-slate-600">{user?.name}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-300 bg-transparent">
              <LogOut className="h-4 w-4 mr-2" />
              Çıkış
            </Button>
          </div>
          
          {/* Navigation Menu */}
          <div className="flex gap-2 border-t border-slate-200 pt-4">
            <Button
              variant={step === "home" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setStep("home")
                setSelectedHospitalId("")
                setSelectedDepartmentId("")
                setSelectedDoctorId("")
                setAppointmentData(null)
              }}
              className={step === "home" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
            >
              <HomeIcon className="h-4 w-4 mr-2" />
              Ana Sayfa
            </Button>
            <Button
              variant={step === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setStep("list")
                setSelectedHospitalId("")
                setSelectedDepartmentId("")
                setSelectedDoctorId("")
                setAppointmentData(null)
              }}
              className={step === "list" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Randevularım
            </Button>
            <Button
              variant={step === "profile" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setStep("profile")
                setSelectedHospitalId("")
                setSelectedDepartmentId("")
                setSelectedDoctorId("")
                setAppointmentData(null)
              }}
              className={step === "profile" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
            >
              <User className="h-4 w-4 mr-2" />
              Kişisel Bilgiler
            </Button>
            {isAdmin && (
              <Button
                variant={step === "firebase-test" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setStep("firebase-test")
                  setSelectedHospitalId("")
                  setSelectedDepartmentId("")
                  setSelectedDoctorId("")
                  setAppointmentData(null)
                }}
                className={step === "firebase-test" ? "bg-green-600 hover:bg-green-700 text-white" : ""}
              >
                <Settings className="h-4 w-4 mr-2" />
                Firebase Test
              </Button>
            )}
            {isAdmin && (
              <Button
                variant={step === "admin" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setStep("admin")
                  setSelectedHospitalId("")
                  setSelectedDepartmentId("")
                  setSelectedDoctorId("")
                  setAppointmentData(null)
                }}
                className={step === "admin" ? "bg-purple-600 hover:bg-purple-700 text-white" : ""}
              >
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {step === "home" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Hoş Geldiniz</h2>
              <p className="text-slate-600">Yeni randevu almak için aşağıdaki butona tıklayın.</p>
            </div>
            <Button
              onClick={() => setStep("hospital")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Yeni Randevu Al
            </Button>
          </div>
        )}

        {step === "hospital" && <HospitalSelector onSelect={handleHospitalSelect} />}

        {step === "department" && (
          <DepartmentSelector
            hospitalId={selectedHospitalId}
            onSelect={handleDepartmentSelect}
            onBack={() => setStep("hospital")}
          />
        )}

        {step === "doctor" && (
          <DoctorSelector
            departmentId={selectedDepartmentId}
            onSelect={handleDoctorSelect}
            onBack={() => setStep("department")}
          />
        )}

        {step === "booking" && (
          <AppointmentBooking
            doctorId={selectedDoctorId}
            onBack={() => setStep("doctor")}
            onComplete={handleAppointmentBooking}
            isSaving={isSaving}
          />
        )}

        {step === "confirmation" && appointmentData && (
          <AppointmentConfirmation
            appointmentDetails={appointmentData}
            onNewAppointment={() => {
              setStep("hospital")
              setSelectedHospitalId("")
              setSelectedDepartmentId("")
              setSelectedDoctorId("")
              setAppointmentData(null)
            }}
            onViewAppointments={() => {
              setStep("list")
              setSelectedHospitalId("")
              setSelectedDepartmentId("")
              setSelectedDoctorId("")
              setAppointmentData(null)
            }}
          />
        )}

        {step === "list" && (
          <AppointmentsList
            onBack={() => setStep("home")}
            onNewAppointment={() => {
              setStep("hospital")
              setSelectedHospitalId("")
              setSelectedDepartmentId("")
              setSelectedDoctorId("")
              setAppointmentData(null)
            }}
          />
        )}

        {step === "profile" && (
          <ProfilePage
            onBack={() => setStep("home")}
          />
        )}

        {step === "firebase-test" && isAdmin && (
          <div className="w-full space-y-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep("home")}
                className="border-slate-300 bg-transparent"
              >
                <HomeIcon className="h-4 w-4" />
              </Button>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Firebase Bağlantı Testi</h2>
                <p className="text-slate-600 text-sm">Firebase bağlantısını test edin (Sadece Super Admin)</p>
              </div>
            </div>
            <FirebaseTest />
          </div>
        )}

        {step === "admin" && isAdmin && (
          <AdminPanel
            onBack={() => setStep("home")}
          />
        )}
      </div>
    </div>
  )
}
