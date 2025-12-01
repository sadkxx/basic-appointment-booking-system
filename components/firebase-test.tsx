"use client"

import { useState, useEffect } from "react"
import { auth, db } from "@/lib/firebase"
import { collection, getDocs, doc, getDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2, Database, Key } from "lucide-react"

export function FirebaseTest() {
  const [testResults, setTestResults] = useState<{
    config: { status: "loading" | "success" | "error"; message: string }
    firestore: { status: "loading" | "success" | "error"; message: string }
    auth: { status: "loading" | "success" | "error"; message: string }
  }>({
    config: { status: "loading", message: "Kontrol ediliyor..." },
    firestore: { status: "loading", message: "Test edilmedi" },
    auth: { status: "loading", message: "Test edilmedi" },
  })

  useEffect(() => {
    testConfig()
  }, [])

  const testConfig = () => {
    console.log("🔍 Firebase Config Test Başlatılıyor...")
    
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
    const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID

    const missing = []
    if (!apiKey) missing.push("NEXT_PUBLIC_FIREBASE_API_KEY")
    if (!authDomain) missing.push("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN")
    if (!projectId) missing.push("NEXT_PUBLIC_FIREBASE_PROJECT_ID")
    if (!storageBucket) missing.push("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET")
    if (!messagingSenderId) missing.push("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID")
    if (!appId) missing.push("NEXT_PUBLIC_FIREBASE_APP_ID")

    if (missing.length > 0) {
      console.error("❌ Eksik environment variables:", missing)
      setTestResults((prev) => ({
        ...prev,
        config: {
          status: "error",
          message: `Eksik: ${missing.join(", ")}`,
        },
      }))
    } else {
      console.log("✅ Tüm environment variables mevcut!")
      console.log("📋 Config Bilgileri:")
      console.log("  - Project ID:", projectId)
      console.log("  - Auth Domain:", authDomain)
      console.log("  - API Key:", apiKey ? `${apiKey.substring(0, 20)}...` : "YOK")
      setTestResults((prev) => ({
        ...prev,
        config: {
          status: "success",
          message: `Project: ${projectId}`,
        },
      }))
    }
  }

  const testFirestore = async () => {
    console.log("🔥 Firestore Test Başlatılıyor...")
    setTestResults((prev) => ({
      ...prev,
      firestore: { status: "loading", message: "Bağlanılıyor..." },
    }))

    try {
      if (!db) {
        throw new Error("Firestore instance bulunamadı")
      }

      // Test: hospitals koleksiyonunu oku
      const hospitalsRef = collection(db, "hospitals")
      const snapshot = await getDocs(hospitalsRef)

      console.log("✅ Firestore bağlantısı başarılı!")
      console.log(`📊 Hospitals koleksiyonunda ${snapshot.size} döküman bulundu`)

      if (snapshot.size > 0) {
        snapshot.forEach((doc) => {
          console.log(`  - ${doc.id}:`, doc.data())
        })
      } else {
        console.warn("⚠️ Hospitals koleksiyonu boş. Test verisi ekleyin.")
      }

      setTestResults((prev) => ({
        ...prev,
        firestore: {
          status: "success",
          message: `Bağlantı başarılı! (${snapshot.size} hastane bulundu)`,
        },
      }))
    } catch (error: any) {
      console.error("❌ Firestore hatası:", error)
      console.error("Hata detayı:", error.message)
      setTestResults((prev) => ({
        ...prev,
        firestore: {
          status: "error",
          message: error.message || "Bağlantı hatası",
        },
      }))
    }
  }

  const testAuth = () => {
    console.log("🔐 Firebase Auth Test Başlatılıyor...")
    setTestResults((prev) => ({
      ...prev,
      auth: { status: "loading", message: "Kontrol ediliyor..." },
    }))

    try {
      if (!auth) {
        throw new Error("Auth instance bulunamadı")
      }

      console.log("✅ Firebase Auth instance başarıyla oluşturuldu!")
      console.log("📋 Auth bilgileri:")
      console.log("  - Current User:", auth.currentUser ? auth.currentUser.email : "Giriş yapılmamış")
      console.log("  - Auth Domain:", auth.app.options.authDomain)

      setTestResults((prev) => ({
        ...prev,
        auth: {
          status: "success",
          message: auth.currentUser ? `Kullanıcı: ${auth.currentUser.email}` : "Auth hazır (giriş yapılmamış)",
        },
      }))
    } catch (error: any) {
      console.error("❌ Auth hatası:", error)
      setTestResults((prev) => ({
        ...prev,
        auth: {
          status: "error",
          message: error.message || "Auth hatası",
        },
      }))
    }
  }

  const runAllTests = () => {
    console.log("🚀 Tüm testler başlatılıyor...")
    testConfig()
    testFirestore()
    testAuth()
  }

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-blue-600" />
          Firebase Bağlantı Testi
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Config Test */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-slate-600" />
              <span className="text-sm font-medium">Config Kontrolü</span>
            </div>
            {testResults.config.status === "loading" && (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            )}
            {testResults.config.status === "success" && (
              <CheckCircle className="h-4 w-4 text-green-600" />
            )}
            {testResults.config.status === "error" && (
              <XCircle className="h-4 w-4 text-red-600" />
            )}
          </div>
          <p
            className={`text-xs ${
              testResults.config.status === "success"
                ? "text-green-600"
                : testResults.config.status === "error"
                ? "text-red-600"
                : "text-slate-600"
            }`}
          >
            {testResults.config.message}
          </p>
        </div>

        {/* Firestore Test */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-slate-600" />
              <span className="text-sm font-medium">Firestore Bağlantısı</span>
            </div>
            {testResults.firestore.status === "loading" && (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            )}
            {testResults.firestore.status === "success" && (
              <CheckCircle className="h-4 w-4 text-green-600" />
            )}
            {testResults.firestore.status === "error" && (
              <XCircle className="h-4 w-4 text-red-600" />
            )}
          </div>
          <p
            className={`text-xs ${
              testResults.firestore.status === "success"
                ? "text-green-600"
                : testResults.firestore.status === "error"
                ? "text-red-600"
                : "text-slate-600"
            }`}
          >
            {testResults.firestore.message}
          </p>
          <Button
            onClick={testFirestore}
            size="sm"
            variant="outline"
            className="w-full"
            disabled={testResults.firestore.status === "loading"}
          >
            Firestore Test Et
          </Button>
        </div>

        {/* Auth Test */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-slate-600" />
              <span className="text-sm font-medium">Auth Kontrolü</span>
            </div>
            {testResults.auth.status === "loading" && (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            )}
            {testResults.auth.status === "success" && (
              <CheckCircle className="h-4 w-4 text-green-600" />
            )}
            {testResults.auth.status === "error" && (
              <XCircle className="h-4 w-4 text-red-600" />
            )}
          </div>
          <p
            className={`text-xs ${
              testResults.auth.status === "success"
                ? "text-green-600"
                : testResults.auth.status === "error"
                ? "text-red-600"
                : "text-slate-600"
            }`}
          >
            {testResults.auth.message}
          </p>
          <Button
            onClick={testAuth}
            size="sm"
            variant="outline"
            className="w-full"
            disabled={testResults.auth.status === "loading"}
          >
            Auth Test Et
          </Button>
        </div>

        <div className="pt-2 border-t border-slate-200">
          <Button onClick={runAllTests} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
            Tüm Testleri Çalıştır
          </Button>
        </div>

        <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600">
          <p className="font-semibold mb-1">💡 Not:</p>
          <p>Test sonuçlarını görmek için tarayıcı console'unu açın (F12)</p>
          <p>Console'da detaylı log'lar görünecektir.</p>
        </div>
      </CardContent>
    </Card>
  )
}

