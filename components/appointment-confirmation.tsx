"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Clock } from "lucide-react"

interface AppointmentConfirmationProps {
  appointmentDetails: {
    hospitalName: string
    departmentName: string
    doctorName: string
    date: string
    time: string
  }
  onNewAppointment: () => void
  onViewAppointments: () => void
}

export function AppointmentConfirmation({
  appointmentDetails,
  onNewAppointment,
  onViewAppointments,
}: AppointmentConfirmationProps) {
  return (
    <div className="w-full space-y-4">
      <div className="text-center">
        <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900">Randevu Başarıyla Oluşturuldu!</h2>
        <p className="text-slate-600 mt-1">Randevu detaylarınız aşağıda görülmektedir</p>
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-6 space-y-3">
          <div className="border-b border-slate-200 pb-3">
            <p className="text-xs text-slate-600 uppercase font-semibold">Hastane</p>
            <p className="text-lg font-semibold text-slate-900">{appointmentDetails.hospitalName}</p>
          </div>

          <div className="border-b border-slate-200 pb-3">
            <p className="text-xs text-slate-600 uppercase font-semibold">Bölüm</p>
            <p className="text-lg font-semibold text-slate-900">{appointmentDetails.departmentName}</p>
          </div>

          <div className="border-b border-slate-200 pb-3">
            <p className="text-xs text-slate-600 uppercase font-semibold">Doktor</p>
            <p className="text-lg font-semibold text-slate-900">{appointmentDetails.doctorName}</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-600 uppercase font-semibold mb-1">Randevu Tarihi</p>
            <p className="text-xl font-bold text-blue-900 mb-2">
              {new Date(appointmentDetails.date).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
                weekday: "long",
              })}
            </p>
            <div className="flex items-center gap-2 text-blue-900">
              <Clock className="h-4 w-4" />
              <p className="text-lg font-semibold">{appointmentDetails.time}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button onClick={onNewAppointment} variant="outline" className="border-slate-300 bg-transparent">
          Yeni Randevu
        </Button>
        <Button onClick={onViewAppointments} className="bg-blue-600 hover:bg-blue-700 text-white">
          Randevularımı Gör
        </Button>
      </div>
    </div>
  )
}
