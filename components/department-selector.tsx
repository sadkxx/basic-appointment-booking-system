"use client"

import { useState, useEffect } from "react"
import { getDepartmentsByHospitalId, getHospitalById } from "@/lib/firebase-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, ArrowRight, Stethoscope, Loader2 } from "lucide-react"

interface DepartmentSelectorProps {
  hospitalId: string
  onSelect: (departmentId: string) => void
  onBack: () => void
}

export function DepartmentSelector({ hospitalId, onSelect, onBack }: DepartmentSelectorProps) {
  const [hospital, setHospital] = useState<{ id: string; name: string; city: string; address: string } | null>(null)
  const [departments, setDepartments] = useState<Array<{ id: string; hospitalId: string; name: string; description: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [hospitalId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [hospitalData, departmentsData] = await Promise.all([
        getHospitalById(hospitalId),
        getDepartmentsByHospitalId(hospitalId),
      ])
      setHospital(hospitalData || null)
      setDepartments(departmentsData)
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
            <h2 className="text-2xl font-bold text-slate-900">Bölüm Seçin</h2>
            <p className="text-slate-600 text-sm">{hospital?.name || "Yükleniyor..."}</p>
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
          <h2 className="text-2xl font-bold text-slate-900">Bölüm Seçin</h2>
          <p className="text-slate-600 text-sm">{hospital?.name}</p>
        </div>
      </div>

      {departments.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-8 text-center">
            <p className="text-slate-600">Bu hastanede henüz bölüm bulunmamaktadır</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {departments.map((dept) => (
          <Card
            key={dept.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-slate-200"
            onClick={() => onSelect(dept.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-slate-900">{dept.name}</h3>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{dept.description}</p>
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
