"use client"

import { useState, useEffect } from "react"
import { getHospitals } from "@/lib/firebase-data"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, ArrowRight, Loader2 } from "lucide-react"

interface HospitalSelectorProps {
  onSelect: (hospitalId: string) => void
}

export function HospitalSelector({ onSelect }: HospitalSelectorProps) {
  const [hospitals, setHospitals] = useState<Array<{ id: string; name: string; city: string; address: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHospitals()
  }, [])

  const loadHospitals = async () => {
    try {
      const data = await getHospitals()
      setHospitals(data)
    } catch (error) {
      console.error("Hastaneler yüklenirken hata:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hastane Seçin</h2>
          <p className="text-slate-600 text-sm mt-1">Randevu almak istediğiniz hastaneyi seçiniz</p>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Hastane Seçin</h2>
        <p className="text-slate-600 text-sm mt-1">Randevu almak istediğiniz hastaneyi seçiniz</p>
      </div>

      {hospitals.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-8 text-center">
            <p className="text-slate-600">Henüz hastane bulunmamaktadır</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {hospitals.map((hospital) => (
          <Card
            key={hospital.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-slate-200"
            onClick={() => onSelect(hospital.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{hospital.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                    <MapPin className="h-4 w-4" />
                    <span>{hospital.city}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{hospital.address}</p>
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
