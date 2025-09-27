"use client"

import { useState } from "react"
import { useDispatch } from "react-redux"
import { clearAllData } from "../store/portfolioSlice"
import { exportPortfolioData, importPortfolioData, getStorageInfo, clearPortfolioState } from "../utils/storage"
import { X, Download, Upload, Trash2, Info, AlertTriangle } from "lucide-react"

interface PortfolioSettingsProps {
  isOpen: boolean
  onClose: () => void
}

export function PortfolioSettings({ isOpen, onClose }: PortfolioSettingsProps) {
  const dispatch = useDispatch()
  const [importText, setImportText] = useState("")
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const storageInfo = getStorageInfo()

  const handleExport = () => {
    try {
      const data = exportPortfolioData()
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `token-portfolio-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setMessage({ type: "success", text: "Portfolio data exported successfully!" })
    } catch (error) {
      setMessage({ type: "error", text: "Failed to export portfolio data" })
    }
  }

  const handleImport = () => {
    if (!importText.trim()) {
      setMessage({ type: "error", text: "Please paste your backup data" })
      return
    }

    try {
      const success = importPortfolioData(importText)
      if (success) {
        // Reload the page to refresh the Redux state
        window.location.reload()
      } else {
        setMessage({ type: "error", text: "Invalid backup data format" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to import portfolio data" })
    }
  }

  const handleClearAll = () => {
    try {
      dispatch(clearAllData())
      clearPortfolioState()
      setShowClearConfirm(false)
      setMessage({ type: "success", text: "All portfolio data cleared successfully!" })
    } catch (error) {
      setMessage({ type: "error", text: "Failed to clear portfolio data" })
    }
  }

  const handleClose = () => {
    setImportText("")
    setShowClearConfirm(false)
    setMessage(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Portfolio Settings</h2>
          <button onClick={handleClose} className="p-1 hover:bg-muted rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Storage Info */}
          {storageInfo && (
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-4 h-4" />
                <h3 className="font-medium">Storage Information</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Tokens tracked:</span>
                  <span className="ml-2 font-medium">{storageInfo.tokenCount}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Data size:</span>
                  <span className="ml-2 font-medium">{storageInfo.sizeInKB} KB</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Last updated:</span>
                  <span className="ml-2 font-medium">
                    {storageInfo.lastUpdated ? new Date(storageInfo.lastUpdated).toLocaleString() : "Never"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Message Display */}
          {message && (
            <div
              className={`p-4 rounded-lg ${
                message.type === "success"
                  ? "bg-green-500/10 border border-green-500/20 text-green-500"
                  : "bg-destructive/10 border border-destructive/20 text-destructive"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Export Section */}
          <div className="space-y-3">
            <h3 className="font-medium">Export Portfolio Data</h3>
            <p className="text-sm text-muted-foreground">
              Download a backup of your portfolio data including all tokens and holdings.
            </p>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Backup
            </button>
          </div>

          {/* Import Section */}
          <div className="space-y-3">
            <h3 className="font-medium">Import Portfolio Data</h3>
            <p className="text-sm text-muted-foreground">
              Restore your portfolio from a previously exported backup file.
            </p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste your backup data here..."
              className="w-full h-32 px-3 py-2 bg-input border border-border rounded-lg resize-none text-sm font-mono"
            />
            <button
              onClick={handleImport}
              disabled={!importText.trim()}
              className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-4 h-4" />
              Import Backup
            </button>
          </div>

          {/* Clear Data Section */}
          <div className="space-y-3">
            <h3 className="font-medium text-destructive">Danger Zone</h3>
            <p className="text-sm text-muted-foreground">
              Permanently delete all portfolio data. This action cannot be undone.
            </p>
            {!showClearConfirm ? (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All Data
              </button>
            ) : (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3 text-destructive">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="font-medium">Are you sure?</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  This will permanently delete all your tokens, holdings, and settings. Make sure you have exported a
                  backup if you want to restore your data later.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleClearAll}
                    className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90 transition-colors"
                  >
                    Yes, Clear All Data
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/90 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
