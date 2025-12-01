"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { getAppointmentsByUserId } from "@/lib/firebase-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Calendar, MapPin, Loader2, Clock } from "lucide-react"

interface AppointmentsListProps {
  onBack: () => void
  onNewAppointment: () => void
}

export function AppointmentsList({ onBack, onNewAppointment }: AppointmentsListProps) {
  const { user } = useAuth()
  const [userAppointments, setUserAppointments] = useState<Array<{
    id: string
    userId: string
    doctorId: string
    date: string
    time: string
    hospitalName: string
    departmentName: string
    doctorName: string
    createdAt: string
  }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadAppointments()
    }
  }, [user])

  const loadAppointments = async () => {
    if (!user) return
    setLoading(true)
    try {
      const appointments = await getAppointmentsByUserId(user.id)
      // Tarihe göre sırala (en yakın tarih önce)
      const sorted = appointments.sort((a, b) => {
        return new Date(a.date).getTime() - new Date(b.date).getTime()
      })
      setUserAppointments(sorted)
    } catch (error) {
      console.error("Randevular yüklenirken hata:", error)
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
            <h2 className="text-2xl font-bold text-slate-900">Randevularım</h2>
            <p className="text-slate-600 text-sm">{user?.name}</p>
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
          <h2 className="text-2xl font-bold text-slate-900">Randevularım</h2>
          <p className="text-slate-600 text-sm">{user?.name}</p>
        </div>
      </div>

      {userAppointments.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-8 text-center">
            <p className="text-slate-600">Henüz hiç randevunuz yok</p>
            <Button onClick={onNewAppointment} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white">
              Yeni Randevu Oluştur
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {userAppointments.map((appointment) => (
            <Card key={appointment.id} className="border-slate-200">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-slate-600 uppercase font-semibold">Doktor</p>
                    <p className="font-semibold text-slate-900">{appointment.doctorName}</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-600 uppercase font-semibold">Bölüm</p>
                    <p className="text-slate-900">{appointment.departmentName}</p>
                  </div>

                  <div className="flex items-center gap-1 text-slate-600">
                    <MapPin className="h-4 w-4" />
                    <p className="text-sm">{appointment.hospitalName}</p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <div className="flex items-center gap-1 text-blue-600 font-semibold">
                      <Calendar className="h-4 w-4" />
                      <p className="text-sm">{new Date(appointment.date).toLocaleDateString("tr-TR")}</p>
                    </div>
                    <div className="flex items-center gap-1 text-blue-600 font-semibold">
                      <Clock className="h-4 w-4" />
                      <p className="text-sm">{appointment.time}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
