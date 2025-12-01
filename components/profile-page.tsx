"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Mail, Calendar, ArrowLeft } from "lucide-react"

interface ProfilePageProps {
  onBack: () => void
}

export function ProfilePage({ onBack }: ProfilePageProps) {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onBack} className="border-slate-300 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Kişisel Bilgiler</h2>
          <p className="text-slate-600 text-sm">Hesap bilgileriniz</p>
        </div>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Hesap Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-600">
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">Ad Soyad</span>
            </div>
            <p className="text-slate-900 font-semibold pl-6">{user.name}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-4 w-4" />
              <span className="text-sm font-medium">E-posta Adresi</span>
            </div>
            <p className="text-slate-900 font-semibold pl-6">{user.email}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-medium">Kullanıcı ID</span>
            </div>
            <p className="text-slate-900 font-semibold pl-6 text-xs font-mono">{user.id}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg">Hesap Ayarları</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600 mb-4">
            Şifre değiştirme ve diğer hesap ayarları yakında eklenecektir.
          </p>
          <Button variant="outline" disabled className="border-slate-300 bg-transparent">
            Şifre Değiştir
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

