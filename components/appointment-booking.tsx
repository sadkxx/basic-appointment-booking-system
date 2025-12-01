"use client"

import type React from "react"
import { useState, useMemo, useEffect } from "react"
import { getDoctorById, getBookedTimeSlots } from "@/lib/firebase-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Calendar, Check, AlertCircle, Clock, Loader2 } from "lucide-react"

interface AppointmentBookingProps {
  doctorId: string
  onBack: () => void
  onComplete: (appointmentData: {
    doctorId: string
    date: string
    time: string
  }) => void
  isSaving?: boolean
}

export function AppointmentBooking({ doctorId, onBack, onComplete, isSaving = false }: AppointmentBookingProps) {
  const [doctor, setDoctor] = useState<{
    id: string
    departmentId: string
    name: string
    specialization: string
    availableDates: string[]
    availableTimeSlots: string[]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [error, setError] = useState<string>("")
  const [bookedTimeSlots, setBookedTimeSlots] = useState<string[]>([])
  const [loadingTimeSlots, setLoadingTimeSlots] = useState(false)

  useEffect(() => {
    loadDoctor()
  }, [doctorId])

  // Seçilen tarih değiştiğinde dolu saatleri yükle
  useEffect(() => {
    if (selectedDate && doctorId) {
      loadBookedTimeSlots()
    } else {
      setBookedTimeSlots([])
    }
  }, [selectedDate, doctorId])

  const loadDoctor = async () => {
    setLoading(true)
    try {
      const doctorData = await getDoctorById(doctorId)
      setDoctor(doctorData || null)
    } catch (error) {
      console.error("Doktor yüklenirken hata:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadBookedTimeSlots = async () => {
    if (!selectedDate || !doctorId) return
    
    setLoadingTimeSlots(true)
    try {
      const booked = await getBookedTimeSlots(doctorId, selectedDate)
      setBookedTimeSlots(booked)
    } catch (error) {
      console.error("Dolu saatler yüklenirken hata:", error)
    } finally {
      setLoadingTimeSlots(false)
    }
  }

  // Geçmiş tarihleri filtrele
  const validDates = useMemo(() => {
    if (!doctor) return []
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    return doctor.availableDates.filter((dateStr) => {
      const date = new Date(dateStr)
      date.setHours(0, 0, 0, 0)
      return date >= today
    })
  }, [doctor])

  if (loading) {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Tarih Seçin</h2>
            <p className="text-slate-600 text-sm">Yükleniyor...</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Hata</h2>
            <p className="text-slate-600 text-sm">Doktor bulunamadı</p>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (!selectedDate) {
      setError("Lütfen bir tarih seçin")
      return
    }

    if (!selectedTime) {
      setError("Lütfen bir saat seçin")
      return
    }

    // Tarih validasyonu
    const selectedDateObj = new Date(selectedDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    selectedDateObj.setHours(0, 0, 0, 0)

    if (selectedDateObj < today) {
      setError("Geçmiş bir tarih seçemezsiniz")
      return
    }

    if (!validDates.includes(selectedDate)) {
      setError("Seçilen tarih doktorun müsait olduğu tarihler arasında değil")
      return
    }

    if (!doctor?.availableTimeSlots.includes(selectedTime)) {
      setError("Seçilen saat doktorun müsait olduğu saatler arasında değil")
      return
    }

    onComplete({
      doctorId,
      date: selectedDate,
      time: selectedTime,
    })
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tarih Seçin</h2>
          <p className="text-slate-600 text-sm">{doctor.name}</p>
        </div>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg">Uygun Tarihler</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
                <AlertCircle className="text-red-600 h-5 w-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {validDates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600">Bu doktor için müsait tarih bulunmamaktadır</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {validDates.map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(date)
                      setError("")
                    }}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      selectedDate === date ? "border-blue-600 bg-blue-50" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Calendar className="h-4 w-4 mx-auto mb-1 text-slate-600" />
                    <div className="text-sm font-medium text-slate-900">
                      {new Date(date).toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "2-digit",
                      })}
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(date).toLocaleDateString("tr-TR", { weekday: "short" })}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedDate && (
              <>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-900">
                    <strong>Seçilen Tarih:</strong> {new Date(selectedDate).toLocaleDateString("tr-TR")}
                  </p>
                </div>

                {/* Saat Seçimi */}
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">
                    Saat Seçin
                    {loadingTimeSlots && (
                      <span className="ml-2 text-xs text-slate-500">(Kontrol ediliyor...)</span>
                    )}
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {doctor.availableTimeSlots.map((time) => {
                      const isBooked = bookedTimeSlots.includes(time)
                      const isSelected = selectedTime === time
                      
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => {
                            if (!isBooked) {
                              setSelectedTime(time)
                              setError("")
                            }
                          }}
                          disabled={isBooked || loadingTimeSlots}
                          className={`p-2 rounded-lg border-2 text-center transition-all text-sm ${
                            isBooked
                              ? "border-red-200 bg-red-50 text-red-500 cursor-not-allowed opacity-60"
                              : isSelected
                              ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold"
                              : "border-slate-200 hover:border-slate-300 text-slate-700"
                          }`}
                          title={isBooked ? "Bu saat dolu" : ""}
                        >
                          <Clock className="h-3 w-3 mx-auto mb-1" />
                          {time}
                          {isBooked && (
                            <span className="block text-xs text-red-600 mt-1">Dolu</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {bookedTimeSlots.length > 0 && (
                    <p className="text-xs text-slate-500 mt-2">
                      {bookedTimeSlots.length} saat dolu
                    </p>
                  )}
                </div>
              </>
            )}

            <Button
              type="submit"
              disabled={!selectedDate || !selectedTime || isSaving}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Randevuyu Tamamla
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
