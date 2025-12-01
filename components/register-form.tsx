"use client"

import type React from "react"
import { useState } from "react"
import { db } from "@/lib/firebase"
import { collection, addDoc, query, where, getDocs } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Loader2 } from "lucide-react"

interface RegisterFormProps {
  onRegisterSuccess: () => void
  onBackToLogin: () => void
}

export function RegisterForm({ onRegisterSuccess, onBackToLogin }: RegisterFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Form validasyonu
    if (!name.trim()) {
      setError("Ad Soyad gereklidir")
      return
    }

    if (!email.trim()) {
      setError("Email adresi gereklidir")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Geçerli bir email adresi giriniz")
      return
    }

    if (!password.trim()) {
      setError("Şifre gereklidir")
      return
    }

    if (password.length < 6) {
      setError("Şifre en az 6 karakter olmalıdır")
      return
    }

    if (password !== confirmPassword) {
      setError("Şifreler eşleşmiyor")
      return
    }

    setLoading(true)

    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }

      // Email'in zaten kullanılıp kullanılmadığını kontrol et
      const emailQuery = query(collection(db, "users"), where("email", "==", email))
      const emailSnapshot = await getDocs(emailQuery)

      if (!emailSnapshot.empty) {
        setError("Bu email adresi zaten kullanılıyor")
        setLoading(false)
        return
      }

      // Kullanıcıyı Firebase'e kaydet
      // 🔥 Firebase - Kullanıcı kaydı (role: "user" olarak başlar, super-admin manuel olarak veritabanından değiştirilir)
      const userRef = await addDoc(collection(db, "users"), {
        name: name.trim(),
        email: email.trim(),
        password: password, // ⚠️ Production'da hash'lenmeli (bcrypt)
        role: "user", // Varsayılan role: "user", super-admin manuel olarak "super-admin" yapılır
        createdAt: new Date().toISOString(),
      })

      console.log("✅ Kullanıcı başarıyla kaydedildi:", userRef.id)
      
      // Başarılı kayıt sonrası login sayfasına yönlendir
      alert("Kayıt başarılı! Giriş yapabilirsiniz.")
      onBackToLogin()
    } catch (error: any) {
      console.error("Kayıt hatası:", error)
      setError(error.message || "Kayıt olurken bir hata oluştu. Lütfen tekrar deneyin.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold text-center text-blue-700">Kayıt Ol</CardTitle>
          <CardDescription className="text-center text-slate-600">
            Yeni hesap oluşturun
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
                <AlertCircle className="text-red-600 h-5 w-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Ad Soyad</label>
              <Input
                type="text"
                placeholder="Adınız Soyadınız"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-slate-300"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <Input
                type="email"
                placeholder="ornek@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-slate-300"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Şifre</label>
              <Input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-slate-300"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Şifre Tekrar</label>
              <Input
                type="password"
                placeholder="••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-slate-300"
                disabled={loading}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                "Kayıt Ol"
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={onBackToLogin}
                className="text-sm text-blue-600 hover:text-blue-700"
                disabled={loading}
              >
                Zaten hesabınız var mı? Giriş yapın
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

