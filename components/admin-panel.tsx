"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, addDoc, deleteDoc, doc, query, where, updateDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Plus, Trash2, Building2, Stethoscope, User, Loader2, Edit2, X, Check } from "lucide-react"

interface Hospital {
  id: string
  name: string
  city: string
  address: string
}

interface Department {
  id: string
  hospitalId: string
  name: string
  description: string
}

interface Doctor {
  id: string
  departmentId: string
  name: string
  specialization: string
  availableDates: string[]
  availableTimeSlots: string[]
}

interface AdminPanelProps {
  onBack: () => void
}

export function AdminPanel({ onBack }: AdminPanelProps) {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("hospitals")

  // Form states
  const [newHospital, setNewHospital] = useState({ name: "", city: "", address: "" })
  const [newDepartment, setNewDepartment] = useState({ hospitalId: "", name: "", description: "" })
  const [newDoctor, setNewDoctor] = useState({
    departmentId: "",
    name: "",
    specialization: "",
    availableDates: "",
    availableTimeSlots: "",
  })

  // Edit states
  const [editingHospital, setEditingHospital] = useState<string | null>(null)
  const [editingDepartment, setEditingDepartment] = useState<string | null>(null)
  const [editingDoctor, setEditingDoctor] = useState<string | null>(null)
  const [editHospitalData, setEditHospitalData] = useState({ name: "", city: "", address: "" })
  const [editDepartmentData, setEditDepartmentData] = useState({ hospitalId: "", name: "", description: "" })
  const [editDoctorData, setEditDoctorData] = useState({
    departmentId: "",
    name: "",
    specialization: "",
    availableDates: "",
    availableTimeSlots: "",
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      await Promise.all([loadHospitals(), loadDepartments(), loadDoctors()])
    } catch (error) {
      console.error("Veri yüklenirken hata:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadHospitals = async () => {
    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      const snapshot = await getDocs(collection(db, "hospitals"))
      const hospitalsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Hospital[]
      setHospitals(hospitalsData)
    } catch (error) {
      console.error("Hastaneler yüklenirken hata:", error)
    }
  }

  const loadDepartments = async () => {
    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      const snapshot = await getDocs(collection(db, "departments"))
      const departmentsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Department[]
      setDepartments(departmentsData)
    } catch (error) {
      console.error("Bölümler yüklenirken hata:", error)
    }
  }

  const loadDoctors = async () => {
    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      const snapshot = await getDocs(collection(db, "doctors"))
      const doctorsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Doctor[]
      setDoctors(doctorsData)
    } catch (error) {
      console.error("Doktorlar yüklenirken hata:", error)
    }
  }

  const addHospital = async () => {
    if (!newHospital.name || !newHospital.city || !newHospital.address) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await addDoc(collection(db, "hospitals"), {
        name: newHospital.name,
        city: newHospital.city,
        address: newHospital.address,
      })
      setNewHospital({ name: "", city: "", address: "" })
      await loadHospitals()
      console.log("✅ Hastane eklendi")
    } catch (error) {
      console.error("Hastane eklenirken hata:", error)
      alert("Hastane eklenirken bir hata oluştu")
    }
  }

  const startEditHospital = (hospital: Hospital) => {
    setEditingHospital(hospital.id)
    setEditHospitalData({
      name: hospital.name,
      city: hospital.city,
      address: hospital.address,
    })
  }

  const cancelEditHospital = () => {
    setEditingHospital(null)
    setEditHospitalData({ name: "", city: "", address: "" })
  }

  const updateHospital = async (id: string) => {
    if (!editHospitalData.name || !editHospitalData.city || !editHospitalData.address) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await updateDoc(doc(db, "hospitals", id), {
        name: editHospitalData.name,
        city: editHospitalData.city,
        address: editHospitalData.address,
      })
      setEditingHospital(null)
      setEditHospitalData({ name: "", city: "", address: "" })
      await loadHospitals()
      console.log("✅ Hastane güncellendi")
    } catch (error) {
      console.error("Hastane güncellenirken hata:", error)
      alert("Hastane güncellenirken bir hata oluştu")
    }
  }

  const deleteHospital = async (id: string) => {
    if (!confirm("Bu hastaneyi silmek istediğinizden emin misiniz?")) return

    try {
      // İlgili bölümleri de sil
      const departmentsToDelete = departments.filter((d) => d.hospitalId === id)
      for (const dept of departmentsToDelete) {
        await deleteDepartment(dept.id, true)
      }

      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await deleteDoc(doc(db, "hospitals", id))
      await loadHospitals()
      await loadDepartments()
      await loadDoctors()
      console.log("✅ Hastane silindi")
    } catch (error) {
      console.error("Hastane silinirken hata:", error)
      alert("Hastane silinirken bir hata oluştu")
    }
  }

  const addDepartment = async () => {
    if (!newDepartment.hospitalId || !newDepartment.name || !newDepartment.description) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await addDoc(collection(db, "departments"), {
        hospitalId: newDepartment.hospitalId,
        name: newDepartment.name,
        description: newDepartment.description,
      })
      setNewDepartment({ hospitalId: "", name: "", description: "" })
      await loadDepartments()
      console.log("✅ Bölüm eklendi")
    } catch (error) {
      console.error("Bölüm eklenirken hata:", error)
      alert("Bölüm eklenirken bir hata oluştu")
    }
  }

  const startEditDepartment = (department: Department) => {
    setEditingDepartment(department.id)
    setEditDepartmentData({
      hospitalId: department.hospitalId,
      name: department.name,
      description: department.description,
    })
  }

  const cancelEditDepartment = () => {
    setEditingDepartment(null)
    setEditDepartmentData({ hospitalId: "", name: "", description: "" })
  }

  const updateDepartment = async (id: string) => {
    if (!editDepartmentData.hospitalId || !editDepartmentData.name || !editDepartmentData.description) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await updateDoc(doc(db, "departments", id), {
        hospitalId: editDepartmentData.hospitalId,
        name: editDepartmentData.name,
        description: editDepartmentData.description,
      })
      setEditingDepartment(null)
      setEditDepartmentData({ hospitalId: "", name: "", description: "" })
      await loadDepartments()
      console.log("✅ Bölüm güncellendi")
    } catch (error) {
      console.error("Bölüm güncellenirken hata:", error)
      alert("Bölüm güncellenirken bir hata oluştu")
    }
  }

  const deleteDepartment = async (id: string, skipConfirm = false) => {
    if (!skipConfirm && !confirm("Bu bölümü silmek istediğinizden emin misiniz?")) return

    try {
      // İlgili doktorları da sil
      const doctorsToDelete = doctors.filter((d) => d.departmentId === id)
      for (const doctor of doctorsToDelete) {
        if (db) {
          await deleteDoc(doc(db, "doctors", doctor.id))
        }
      }

      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await deleteDoc(doc(db, "departments", id))
      await loadDepartments()
      await loadDoctors()
      console.log("✅ Bölüm silindi")
    } catch (error) {
      console.error("Bölüm silinirken hata:", error)
      alert("Bölüm silinirken bir hata oluştu")
    }
  }

  const addDoctor = async () => {
    if (
      !newDoctor.departmentId ||
      !newDoctor.name ||
      !newDoctor.specialization ||
      !newDoctor.availableDates ||
      !newDoctor.availableTimeSlots
    ) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      const dates = newDoctor.availableDates.split(",").map((d) => d.trim())
      const timeSlots = newDoctor.availableTimeSlots.split(",").map((t) => t.trim())

      await addDoc(collection(db, "doctors"), {
        departmentId: newDoctor.departmentId,
        name: newDoctor.name,
        specialization: newDoctor.specialization,
        availableDates: dates,
        availableTimeSlots: timeSlots,
      })
      setNewDoctor({
        departmentId: "",
        name: "",
        specialization: "",
        availableDates: "",
        availableTimeSlots: "",
      })
      await loadDoctors()
      console.log("✅ Doktor eklendi")
    } catch (error) {
      console.error("Doktor eklenirken hata:", error)
      alert("Doktor eklenirken bir hata oluştu")
    }
  }

  const startEditDoctor = (doctor: Doctor) => {
    setEditingDoctor(doctor.id)
    setEditDoctorData({
      departmentId: doctor.departmentId,
      name: doctor.name,
      specialization: doctor.specialization,
      availableDates: doctor.availableDates.join(", "),
      availableTimeSlots: doctor.availableTimeSlots.join(", "),
    })
  }

  const cancelEditDoctor = () => {
    setEditingDoctor(null)
    setEditDoctorData({
      departmentId: "",
      name: "",
      specialization: "",
      availableDates: "",
      availableTimeSlots: "",
    })
  }

  const updateDoctor = async (id: string) => {
    if (
      !editDoctorData.departmentId ||
      !editDoctorData.name ||
      !editDoctorData.specialization ||
      !editDoctorData.availableDates ||
      !editDoctorData.availableTimeSlots
    ) {
      alert("Lütfen tüm alanları doldurun")
      return
    }

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      const dates = editDoctorData.availableDates.split(",").map((d) => d.trim())
      const timeSlots = editDoctorData.availableTimeSlots.split(",").map((t) => t.trim())

      await updateDoc(doc(db, "doctors", id), {
        departmentId: editDoctorData.departmentId,
        name: editDoctorData.name,
        specialization: editDoctorData.specialization,
        availableDates: dates,
        availableTimeSlots: timeSlots,
      })
      setEditingDoctor(null)
      setEditDoctorData({
        departmentId: "",
        name: "",
        specialization: "",
        availableDates: "",
        availableTimeSlots: "",
      })
      await loadDoctors()
      console.log("✅ Doktor güncellendi")
    } catch (error) {
      console.error("Doktor güncellenirken hata:", error)
      alert("Doktor güncellenirken bir hata oluştu")
    }
  }

  const deleteDoctor = async (id: string) => {
    if (!confirm("Bu doktoru silmek istediğinizden emin misiniz?")) return

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }
      await deleteDoc(doc(db, "doctors", id))
      await loadDoctors()
      console.log("✅ Doktor silindi")
    } catch (error) {
      console.error("Doktor silinirken hata:", error)
      alert("Doktor silinirken bir hata oluştu")
    }
  }

  if (loading) {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Admin Paneli</h2>
          </div>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Paneli</h2>
          <p className="text-slate-600 text-sm">Hastane, Bölüm ve Doktor Yönetimi</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hospitals">
            <Building2 className="h-4 w-4 mr-2" />
            Hastaneler
          </TabsTrigger>
          <TabsTrigger value="departments">
            <Stethoscope className="h-4 w-4 mr-2" />
            Bölümler
          </TabsTrigger>
          <TabsTrigger value="doctors">
            <User className="h-4 w-4 mr-2" />
            Doktorlar
          </TabsTrigger>
        </TabsList>

        {/* Hastaneler Tab */}
        <TabsContent value="hospitals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Yeni Hastane Ekle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Hastane Adı"
                value={newHospital.name}
                onChange={(e) => setNewHospital({ ...newHospital, name: e.target.value })}
              />
              <Input
                placeholder="Şehir"
                value={newHospital.city}
                onChange={(e) => setNewHospital({ ...newHospital, city: e.target.value })}
              />
              <Input
                placeholder="Adres"
                value={newHospital.address}
                onChange={(e) => setNewHospital({ ...newHospital, address: e.target.value })}
              />
              <Button onClick={addHospital} className="w-full bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Hastane Ekle
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900">Mevcut Hastaneler ({hospitals.length})</h3>
            {hospitals.map((hospital) => (
              <Card key={hospital.id}>
                <CardContent className="p-4">
                  {editingHospital === hospital.id ? (
                    <div className="space-y-3">
                      <Input
                        placeholder="Hastane Adı"
                        value={editHospitalData.name}
                        onChange={(e) => setEditHospitalData({ ...editHospitalData, name: e.target.value })}
                      />
                      <Input
                        placeholder="Şehir"
                        value={editHospitalData.city}
                        onChange={(e) => setEditHospitalData({ ...editHospitalData, city: e.target.value })}
                      />
                      <Input
                        placeholder="Adres"
                        value={editHospitalData.address}
                        onChange={(e) => setEditHospitalData({ ...editHospitalData, address: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => updateHospital(hospital.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Kaydet
                        </Button>
                        <Button
                          onClick={cancelEditHospital}
                          variant="outline"
                          className="flex-1"
                        >
                          <X className="h-4 w-4 mr-2" />
                          İptal
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{hospital.name}</p>
                        <p className="text-sm text-slate-600">{hospital.city} - {hospital.address}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => startEditHospital(hospital)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteHospital(hospital.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Bölümler Tab */}
        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Yeni Bölüm Ekle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
                value={newDepartment.hospitalId}
                onChange={(e) => setNewDepartment({ ...newDepartment, hospitalId: e.target.value })}
              >
                <option value="">Hastane Seçin</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Bölüm Adı"
                value={newDepartment.name}
                onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
              />
              <Input
                placeholder="Açıklama"
                value={newDepartment.description}
                onChange={(e) => setNewDepartment({ ...newDepartment, description: e.target.value })}
              />
              <Button onClick={addDepartment} className="w-full bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Bölüm Ekle
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900">Mevcut Bölümler ({departments.length})</h3>
            {departments.map((department) => {
              const hospital = hospitals.find((h) => h.id === department.hospitalId)
              return (
                <Card key={department.id}>
                  <CardContent className="p-4">
                    {editingDepartment === department.id ? (
                      <div className="space-y-3">
                        <select
                          className="w-full px-3 py-2 border border-slate-300 rounded-md"
                          value={editDepartmentData.hospitalId}
                          onChange={(e) => setEditDepartmentData({ ...editDepartmentData, hospitalId: e.target.value })}
                        >
                          <option value="">Hastane Seçin</option>
                          {hospitals.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name}
                            </option>
                          ))}
                        </select>
                        <Input
                          placeholder="Bölüm Adı"
                          value={editDepartmentData.name}
                          onChange={(e) => setEditDepartmentData({ ...editDepartmentData, name: e.target.value })}
                        />
                        <Input
                          placeholder="Açıklama"
                          value={editDepartmentData.description}
                          onChange={(e) => setEditDepartmentData({ ...editDepartmentData, description: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={() => updateDepartment(department.id)}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Kaydet
                          </Button>
                          <Button
                            onClick={cancelEditDepartment}
                            variant="outline"
                            className="flex-1"
                          >
                            <X className="h-4 w-4 mr-2" />
                            İptal
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-900">{department.name}</p>
                          <p className="text-sm text-slate-600">
                            {hospital?.name || "Bilinmeyen Hastane"} - {department.description}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEditDepartment(department)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteDepartment(department.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Doktorlar Tab */}
        <TabsContent value="doctors" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Yeni Doktor Ekle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <select
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
                value={newDoctor.departmentId}
                onChange={(e) => setNewDoctor({ ...newDoctor, departmentId: e.target.value })}
              >
                <option value="">Bölüm Seçin</option>
                {departments.map((d) => {
                  const hospital = hospitals.find((h) => h.id === d.hospitalId)
                  return (
                    <option key={d.id} value={d.id}>
                      {d.name} - {hospital?.name}
                    </option>
                  )
                })}
              </select>
              <Input
                placeholder="Doktor Adı"
                value={newDoctor.name}
                onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
              />
              <Input
                placeholder="Uzmanlık"
                value={newDoctor.specialization}
                onChange={(e) => setNewDoctor({ ...newDoctor, specialization: e.target.value })}
              />
              <Input
                placeholder="Uygun Tarihler (virgülle ayırın, örn: 2025-12-05, 2025-12-10)"
                value={newDoctor.availableDates}
                onChange={(e) => setNewDoctor({ ...newDoctor, availableDates: e.target.value })}
              />
              <Input
                placeholder="Uygun Saatler (virgülle ayırın, örn: 09:00, 10:00, 14:00)"
                value={newDoctor.availableTimeSlots}
                onChange={(e) => setNewDoctor({ ...newDoctor, availableTimeSlots: e.target.value })}
              />
              <Button onClick={addDoctor} className="w-full bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Doktor Ekle
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900">Mevcut Doktorlar ({doctors.length})</h3>
            {doctors.map((doctor) => {
              const department = departments.find((d) => d.id === doctor.departmentId)
              const hospital = hospitals.find((h) => h.id === department?.hospitalId)
              return (
                <Card key={doctor.id}>
                  <CardContent className="p-4">
                    {editingDoctor === doctor.id ? (
                      <div className="space-y-3">
                        <select
                          className="w-full px-3 py-2 border border-slate-300 rounded-md"
                          value={editDoctorData.departmentId}
                          onChange={(e) => setEditDoctorData({ ...editDoctorData, departmentId: e.target.value })}
                        >
                          <option value="">Bölüm Seçin</option>
                          {departments.map((d) => {
                            const hosp = hospitals.find((h) => h.id === d.hospitalId)
                            return (
                              <option key={d.id} value={d.id}>
                                {d.name} - {hosp?.name}
                              </option>
                            )
                          })}
                        </select>
                        <Input
                          placeholder="Doktor Adı"
                          value={editDoctorData.name}
                          onChange={(e) => setEditDoctorData({ ...editDoctorData, name: e.target.value })}
                        />
                        <Input
                          placeholder="Uzmanlık"
                          value={editDoctorData.specialization}
                          onChange={(e) => setEditDoctorData({ ...editDoctorData, specialization: e.target.value })}
                        />
                        <Input
                          placeholder="Uygun Tarihler (virgülle ayırın, örn: 2025-12-05, 2025-12-10)"
                          value={editDoctorData.availableDates}
                          onChange={(e) => setEditDoctorData({ ...editDoctorData, availableDates: e.target.value })}
                        />
                        <Input
                          placeholder="Uygun Saatler (virgülle ayırın, örn: 09:00, 10:00, 14:00)"
                          value={editDoctorData.availableTimeSlots}
                          onChange={(e) => setEditDoctorData({ ...editDoctorData, availableTimeSlots: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={() => updateDoctor(doctor.id)}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Kaydet
                          </Button>
                          <Button
                            onClick={cancelEditDoctor}
                            variant="outline"
                            className="flex-1"
                          >
                            <X className="h-4 w-4 mr-2" />
                            İptal
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-900">{doctor.name}</p>
                          <p className="text-sm text-slate-600">
                            {doctor.specialization} - {department?.name || "Bilinmeyen Bölüm"} - {hospital?.name || "Bilinmeyen Hastane"}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {doctor.availableDates.length} tarih, {doctor.availableTimeSlots.length} saat
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEditDoctor(doctor)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteDoctor(doctor.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

