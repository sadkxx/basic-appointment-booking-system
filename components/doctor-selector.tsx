"use client"

import { useState, useEffect } from "react"
import { getDoctorsByDepartmentId, getDepartmentById } from "@/lib/firebase-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, ArrowRight, User, Loader2 } from "lucide-react"

interface DoctorSelectorProps {
  departmentId: string
  onSelect: (doctorId: string) => void
  onBack: () => void
}

export function DoctorSelector({ departmentId, onSelect, onBack }: DoctorSelectorProps) {
  const [department, setDepartment] = useState<{ id: string; hospitalId: string; name: string; description: string } | null>(null)
  const [doctors, setDoctors] = useState<Array<{ id: string; departmentId: string; name: string; specialization: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [departmentId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [departmentData, doctorsData] = await Promise.all([
        getDepartmentById(departmentId),
        getDoctorsByDepartmentId(departmentId),
      ])
      setDepartment(departmentData || null)
      setDoctors(doctorsData)
    } catch (error) {
      console.error("Veri yüklenirken hata:", error)
    } finally {
      setLoading(false)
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
            <h2 className="text-2xl font-bold text-slate-900">Doktor Seçin</h2>
            <p className="text-slate-600 text-sm">{department?.name || "Yükleniyor..."}</p>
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
          <h2 className="text-2xl font-bold text-slate-900">Doktor Seçin</h2>
          <p className="text-slate-600 text-sm">{department?.name}</p>
        </div>
      </div>

      {doctors.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-8 text-center">
            <p className="text-slate-600">Bu bölümde henüz doktor bulunmamaktadır</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {doctors.map((doctor) => (
          <Card
            key={doctor.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-slate-200"
            onClick={() => onSelect(doctor.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    <div>
                      <h3 className="font-semibold text-slate-900">{doctor.name}</h3>
                      <p className="text-sm text-slate-600">{doctor.specialization}</p>
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-blue-600 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}
    </div>
  )
}
