"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { db } from "./firebase"
import { collection, query, where, getDocs } from "firebase/firestore"

interface AuthContextType {
  isLoggedIn: boolean
  user: { id: string; email: string; name: string; role: string } | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AUTH_STORAGE_KEY = "appointment_auth"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<{ id: string; email: string; name: string; role: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Admin kontrolü - Firebase'den gelen role'e göre
  const isAdmin = user?.role === "super-admin"

  // 🔥 Firebase - Sayfa yüklendiğinde localStorage'dan auth durumunu oku
  useEffect(() => {
    try {
      const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY)
      if (storedAuth) {
        const parsedAuth = JSON.parse(storedAuth)
        setUser(parsedAuth.user)
        setIsLoggedIn(parsedAuth.isLoggedIn)
      }
    } catch (error) {
      console.error("Auth state yüklenirken hata:", error)
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (!db) {
        throw new Error("Firebase bağlantısı kurulamadı")
      }

      // 🔥 Firebase - Kullanıcıyı Firebase'den bul
      const q = query(collection(db, "users"), where("email", "==", email))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        return false
      }

      const userDoc = snapshot.docs[0]
      const userData = userDoc.data()

      // Şifre kontrolü (⚠️ Production'da hash'lenmiş şifre ile karşılaştırılmalı)
      if (userData.password !== password) {
        return false
      }

      // Kullanıcı bilgilerini set et
      const userInfo = {
        id: userDoc.id,
        email: userData.email,
        name: userData.name,
        role: userData.role || "user", // Role yoksa "user" varsayılan
      }

      setUser(userInfo)
      setIsLoggedIn(true)

      // localStorage'a kaydet
      try {
        localStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ isLoggedIn: true, user: userInfo })
        )
      } catch (error) {
        console.error("Auth state kaydedilirken hata:", error)
      }

      console.log("✅ Giriş başarılı:", userInfo)
      return true
    } catch (error) {
      console.error("Login hatası:", error)
      return false
    }
  }

  const logout = () => {
    setIsLoggedIn(false)
    setUser(null)
    
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch (error) {
      console.error("Auth state silinirken hata:", error)
    }
  }

  return <AuthContext.Provider value={{ isLoggedIn, user, login, logout, isLoading, isAdmin }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
