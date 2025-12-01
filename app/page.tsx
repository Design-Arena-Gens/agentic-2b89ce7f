'use client'

import { useState, useEffect } from 'react'

interface Record {
  id: string
  checkNumber: string
  plateNumber: string
  yukBilan: number
  yuksiz: number
  sofVazin: number
  date: string
  summa: number
}

export default function Home() {
  const [records, setRecords] = useState<Record[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [alarmActive, setAlarmActive] = useState(false)

  const [formData, setFormData] = useState({
    checkNumber: '',
    plateNumber: '',
    yukBilan: '',
    yuksiz: '',
    date: new Date().toISOString().split('T')[0],
    summa: '30000'
  })

  useEffect(() => {
    const savedRecords = localStorage.getItem('camelRecords')
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords))
    }
  }, [])

  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem('camelRecords', JSON.stringify(records))
    }
  }, [records])

  useEffect(() => {
    if (alarmActive) {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwPUKfk77RgGgU7k9n0yHgrBSF1xu/glEILElyx6OyrWBQLR6Hh8btpHQQpfcvx24k4CBxp')
      audio.loop = true
      audio.play().catch(console.error)

      return () => {
        audio.pause()
      }
    }
  }, [alarmActive])

  const calculateSofVazin = (yukBilan: number, yuksiz: number) => {
    return yukBilan - yuksiz
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const updated = { ...prev, [name]: value }

      if (name === 'yukBilan' || name === 'yuksiz') {
        const yukBilan = parseFloat(name === 'yukBilan' ? value : updated.yukBilan) || 0
        const yuksiz = parseFloat(name === 'yuksiz' ? value : updated.yuksiz) || 0

        if (yukBilan < yuksiz) {
          setAlarmActive(true)
        } else {
          setAlarmActive(false)
        }
      }

      return updated
    })
  }

  const handleAdd = () => {
    const yukBilan = parseFloat(formData.yukBilan) || 0
    const yuksiz = parseFloat(formData.yuksiz) || 0
    const sofVazin = calculateSofVazin(yukBilan, yuksiz)

    if (!formData.plateNumber || !formData.checkNumber) {
      alert('Iltimos, raqam va chek raqamini kiriting!')
      return
    }

    if (yukBilan < yuksiz) {
      alert('Xato! Yuk bilan og\'irligi yuksiz og\'irligidan kam bo\'lishi mumkin emas!')
      return
    }

    const newRecord: Record = {
      id: Date.now().toString(),
      checkNumber: formData.checkNumber,
      plateNumber: formData.plateNumber,
      yukBilan,
      yuksiz,
      sofVazin,
      date: formData.date,
      summa: parseFloat(formData.summa) || 0
    }

    setRecords(prev => [...prev, newRecord])
    setFormData({
      checkNumber: '',
      plateNumber: '',
      yukBilan: '',
      yuksiz: '',
      date: new Date().toISOString().split('T')[0],
      summa: '30000'
    })
    setAlarmActive(false)
  }

  const handleEdit = (id: string) => {
    const record = records.find(r => r.id === id)
    if (record) {
      setFormData({
        checkNumber: record.checkNumber,
        plateNumber: record.plateNumber,
        yukBilan: record.yukBilan.toString(),
        yuksiz: record.yuksiz.toString(),
        date: record.date,
        summa: record.summa.toString()
      })
      setEditingId(id)
    }
  }

  const handleUpdate = () => {
    if (!editingId) return

    const yukBilan = parseFloat(formData.yukBilan) || 0
    const yuksiz = parseFloat(formData.yuksiz) || 0
    const sofVazin = calculateSofVazin(yukBilan, yuksiz)

    if (yukBilan < yuksiz) {
      alert('Xato! Yuk bilan og\'irligi yuksiz og\'irligidan kam bo\'lishi mumkin emas!')
      return
    }

    setRecords(prev => prev.map(record =>
      record.id === editingId
        ? {
            ...record,
            checkNumber: formData.checkNumber,
            plateNumber: formData.plateNumber,
            yukBilan,
            yuksiz,
            sofVazin,
            date: formData.date,
            summa: parseFloat(formData.summa) || 0
          }
        : record
    ))

    setFormData({
      checkNumber: '',
      plateNumber: '',
      yukBilan: '',
      yuksiz: '',
      date: new Date().toISOString().split('T')[0],
      summa: '30000'
    })
    setEditingId(null)
    setAlarmActive(false)
  }

  const handleDelete = (id: string) => {
    if (confirm('Ushbu yozuvni o\'chirmoqchimisiz?')) {
      setRecords(prev => prev.filter(record => record.id !== id))
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleReload = () => {
    window.location.reload()
  }

  const filteredRecords = records.filter(record => {
    const search = searchTerm.toLowerCase()
    return (
      record.checkNumber.toLowerCase().includes(search) ||
      record.plateNumber.toLowerCase().includes(search) ||
      record.date.includes(search)
    )
  })

  const highlightText = (text: string) => {
    if (!searchTerm) return text
    const regex = new RegExp(`(${searchTerm})`, 'gi')
    return text.toString().split(regex).map((part, i) =>
      regex.test(part) ? <span key={i} className="bg-red-500 text-white">{part}</span> : part
    )
  }

  return (
    <div
      className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}
      style={{
        backgroundImage: 'url(https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=1920&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className={`min-h-screen ${darkMode ? 'bg-black bg-opacity-70' : 'bg-white bg-opacity-85'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-800 text-white p-6 shadow-lg print:hidden">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="text-5xl">🐪</div>
                <h1 className="text-3xl font-bold">Tuya Logistika Tizimi</h1>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 rounded-full hover:bg-amber-700 transition-colors"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Qidirish (Raqam, Chek, Sana)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-gray-900 border-2 border-amber-300 focus:border-amber-500 focus:outline-none"
              />
              <span className="absolute right-3 top-3 text-2xl">🔍</span>
            </div>
          </div>
        </div>

        {/* Alarm Indicator */}
        {alarmActive && (
          <div className="bg-red-600 text-white text-center py-3 font-bold text-lg animate-pulse print:hidden">
            ⚠️ OGOHLANTIRISH: Yuk bilan og'irligi yuksiz og'irligidan kam! ⚠️
          </div>
        )}

        {/* Main Content */}
        <div className="max-w-7xl mx-auto p-6">
          {/* Data Entry Form */}
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl p-6 mb-6 print:hidden`}>
            <h2 className="text-2xl font-bold mb-4">Ma'lumot Kiritish</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Chek Raqami</label>
                <input
                  type="text"
                  name="checkNumber"
                  value={formData.checkNumber}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Plate Number</label>
                <input
                  type="text"
                  name="plateNumber"
                  value={formData.plateNumber}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Yuk bilan (Kg)</label>
                <input
                  type="number"
                  name="yukBilan"
                  value={formData.yukBilan}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Yuksiz (Kg)</label>
                <input
                  type="number"
                  name="yuksiz"
                  value={formData.yuksiz}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Sof Vazin (Kg)</label>
                <input
                  type="number"
                  value={formData.yukBilan && formData.yuksiz ? calculateSofVazin(parseFloat(formData.yukBilan) || 0, parseFloat(formData.yuksiz) || 0) : ''}
                  disabled
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-600 border-gray-600' : 'bg-gray-100 border-gray-300'} cursor-not-allowed`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Date (Sana)</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Summa</label>
                <input
                  type="number"
                  name="summa"
                  value={formData.summa}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              {editingId ? (
                <>
                  <button
                    onClick={handleUpdate}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    ✓ Yangilash
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(null)
                      setFormData({
                        checkNumber: '',
                        plateNumber: '',
                        yukBilan: '',
                        yuksiz: '',
                        date: new Date().toISOString().split('T')[0],
                        summa: '30000'
                      })
                      setAlarmActive(false)
                    }}
                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                  >
                    ✕ Bekor qilish
                  </button>
                </>
              ) : (
                <button
                  onClick={handleAdd}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                >
                  + Qo'shish
                </button>
              )}
              <button
                onClick={handlePrint}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
              >
                🖨️ Print
              </button>
              <button
                onClick={handleReload}
                className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
              >
                🔄 Reload
              </button>
            </div>
          </div>

          {/* Table */}
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-amber-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Chek Raqami</th>
                    <th className="px-4 py-3 text-left font-semibold">Plate_Number</th>
                    <th className="px-4 py-3 text-left font-semibold">Yuk_bilan</th>
                    <th className="px-4 py-3 text-left font-semibold">Yuksiz</th>
                    <th className="px-4 py-3 text-left font-semibold">Sof_Vazin</th>
                    <th className="px-4 py-3 text-left font-semibold">Sana (Date)</th>
                    <th className="px-4 py-3 text-left font-semibold">Price</th>
                    <th className="px-4 py-3 text-left font-semibold print:hidden">Amallar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-gray-500">
                        Ma'lumot yo'q
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((record) => (
                      <tr
                        key={record.id}
                        className={`border-b ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'} transition-colors`}
                      >
                        <td className="px-4 py-3">{highlightText(record.checkNumber)}</td>
                        <td className="px-4 py-3">{highlightText(record.plateNumber)}</td>
                        <td className="px-4 py-3">{record.yukBilan.toLocaleString()} kg</td>
                        <td className="px-4 py-3">{record.yuksiz.toLocaleString()} kg</td>
                        <td className="px-4 py-3 font-semibold">{record.sofVazin.toLocaleString()} kg</td>
                        <td className="px-4 py-3">{highlightText(record.date)}</td>
                        <td className="px-4 py-3 font-semibold">{record.summa.toLocaleString()} so'm</td>
                        <td className="px-4 py-3 print:hidden">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(record.id)}
                              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => handleDelete(record.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 print:hidden">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-4`}>
              <h3 className="text-lg font-semibold text-amber-600">Jami Yozuvlar</h3>
              <p className="text-3xl font-bold mt-2">{filteredRecords.length}</p>
            </div>
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-4`}>
              <h3 className="text-lg font-semibold text-amber-600">Jami Yuk (Sof)</h3>
              <p className="text-3xl font-bold mt-2">
                {filteredRecords.reduce((sum, r) => sum + r.sofVazin, 0).toLocaleString()} kg
              </p>
            </div>
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-4`}>
              <h3 className="text-lg font-semibold text-amber-600">Jami Summa</h3>
              <p className="text-3xl font-bold mt-2">
                {filteredRecords.reduce((sum, r) => sum + r.summa, 0).toLocaleString()} so'm
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
