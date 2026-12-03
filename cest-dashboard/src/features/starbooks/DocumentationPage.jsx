import { useState, useEffect, useMemo, useRef } from "react";
import { MapPin, Image as ImageIcon, Calendar, X, Download, Filter, Search, RefreshCw, Upload, Trash2 } from "lucide-react";
import { db } from "../../shared/services/supabaseClient";
import { validateStarbooksImageFile } from "../../shared/services/starbooksStorageService";
import { useAuth, getUserDisplayName } from "../../shared/hooks/useAuth.jsx";
import { Modal, ModalPanel } from "../../components/ui/Modal";
import { PaginationBar } from "../../components/ui/PaginationBar";
import { PageHeader } from "../../components/ui/PageHeader";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { ConfirmModal } from "../../components/ui/ConfirmModal";

const IMAGE_CATEGORIES = [
  "Installation",
  "Training",
  "Maintenance",
  "Inspection",
  "Event",
  "Upgrade",
  "General",
  "Other",
];

export const DocumentationPage = ({ darkMode, readOnly = false }) => {
  const { user } = useAuth();
  const uploadedBy = getUserDisplayName(user);
  const fileInputRef = useRef(null);

  const [selectedCity, setSelectedCity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [documentationData, setDocumentationData] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    unitId: "",
    category: "Installation",
    caption: "",
    isPrimary: false,
    file: null,
  });
  const itemsPerPage = 12;

  
  useEffect(() => {
    loadDocumentation();
    loadUnits();
  }, []);

  const loadUnits = async () => {
    try {
      const data = await db.getActiveStarbooksUnits();
      setUnits(data || []);
    } catch (err) {
      console.error("Error loading units:", err);
      setUnits([]);
    }
  };

  const loadDocumentation = async () => {
    try {
      setLoading(true);
      const data = await db.getStarbooksDocumentation();
      
      
      const transformed = data.flatMap(unit => {
        
        const images = typeof unit.images === 'string' ? JSON.parse(unit.images) : unit.images;
        
        
        if (images && images.length > 0) {
          return images.map(img => ({
            id: `${unit.id}-${img.id}`,
            imageRecordId: img.id,
            unitId: unit.id,
            city: unit.municipality,
            location: unit.location,
            image: img.image_url,
            date: img.uploaded_at || unit.installation_date || unit.created_at,
            description: img.caption || unit.documentation_notes || `${unit.category} at ${unit.location}`,
            category: img.category || unit.category || 'General',
            unitCode: unit.unit_code,
            province: unit.province,
            status: unit.status
          }));
        }
        
        
        if (unit.primary_image_url) {
          return [{
            id: `${unit.id}-primary`,
            unitId: unit.id,
            city: unit.municipality,
            location: unit.location,
            image: unit.primary_image_url,
            date: unit.installation_date || unit.created_at,
            description: unit.documentation_notes || `${unit.category} at ${unit.location}`,
            category: unit.category || 'Installation',
            unitCode: unit.unit_code,
            province: unit.province,
            status: unit.status
          }];
        }
        
        
        return [];
      });
      
      setDocumentationData(transformed);
    } catch (error) {
      console.error('Error loading documentation:', error);
      setDocumentationData([]);
    } finally {
      setLoading(false);
    }
  };

  const cities = ["all", ...new Set(documentationData.map(item => item.city))];

  const filteredData = documentationData.filter(item => {
    const matchesCity = selectedCity === "all" || item.city === selectedCity;
    const matchesSearch = item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCity && matchesSearch;
  });

  
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCity]);

  
  const theme = useMemo(() => ({
    cardBg: darkMode ? 'rgba(18, 35, 59, 0.95)' : 'rgba(255, 255, 255, 0.98)',
    borderColor: darkMode ? 'rgba(148, 163, 184, 0.1)' : 'rgba(226, 232, 240, 0.8)',
    textPrimary: darkMode ? '#f1f5f9' : '#0b1b33',
    textSecondary: darkMode ? '#94a3b8' : '#475569',
    hoverBg: darkMode ? 'rgba(51, 65, 85, 0.8)' : 'rgba(241, 245, 249, 0.9)',
    inputBg: darkMode ? 'rgba(11, 27, 51, 0.95)' : 'rgba(248, 250, 252, 0.98)',
    sectionBg: darkMode ? 'rgba(11, 27, 51, 0.95)' : 'rgba(241, 245, 249, 0.95)',
  }), [darkMode]);

  
  const stats = useMemo(() => ({
    total: documentationData.length,
    cities: cities.length - 1,
    filtered: filteredData.length,
  }), [documentationData, cities, filteredData]);

  const resetUploadForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setUploadError("");
    setUploadForm({
      unitId: "",
      category: "Installation",
      caption: "",
      isPrimary: false,
      file: null,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openUploadModal = () => {
    resetUploadForm();
    setShowUploadModal(true);
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    setUploadError("");
    if (!file) {
      setUploadForm((prev) => ({ ...prev, file: null }));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      return;
    }
    const err = validateStarbooksImageFile(file);
    if (err) {
      setUploadError(err);
      setUploadForm((prev) => ({ ...prev, file: null }));
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadForm((prev) => ({ ...prev, file }));
  };

  const handleUpload = async () => {
    setUploadError("");
    if (!uploadForm.unitId) {
      setUploadError("Select a STARBOOKS unit.");
      return;
    }
    const fileErr = validateStarbooksImageFile(uploadForm.file);
    if (fileErr) {
      setUploadError(fileErr);
      return;
    }

    setUploading(true);
    try {
      await db.uploadStarbooksDocumentationImage(uploadForm.file, uploadForm.unitId, {
        caption: uploadForm.caption.trim() || null,
        category: uploadForm.category,
        isPrimary: uploadForm.isPrimary,
        uploadedBy,
      });
      setShowUploadModal(false);
      resetUploadForm();
      await loadDocumentation();
    } catch (err) {
      console.error(err);
      setUploadError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async () => {
    if (!selectedImage?.imageRecordId) return;
    setDeleting(true);
    try {
      await db.deleteStarbooksImage(selectedImage.imageRecordId);
      setShowDeleteConfirm(false);
      setSelectedImage(null);
      await loadDocumentation();
    } catch (err) {
      console.error(err);
      alert(err.message || "Could not delete image.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      <PageHeader
        darkMode={darkMode}
        actionsOnly
        actions={
          <div className="flex flex-wrap gap-2">
            {!readOnly && (
              <button
                type="button"
                onClick={openUploadModal}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white"
                style={{
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  boxShadow: "0 4px 14px rgba(16, 185, 129, 0.35)",
                }}
              >
                <Upload className="w-4 h-4" />
                Upload image
              </button>
            )}
            <button
              onClick={loadDocumentation}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, #004A98 0%, #0066CC 100%)",
                boxShadow: "0 4px 14px rgba(0, 74, 152, 0.35)",
              }}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        }
      />

      {}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl transition-all hover:scale-105 duration-300" style={{
          background: theme.cardBg,
          border: `1px solid ${theme.borderColor}`,
          boxShadow: darkMode 
            ? '0 8px 32px rgba(0, 0, 0, 0.4)' 
            : '0 8px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.08)'
        }}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
              <ImageIcon className="w-6 h-6" style={{ color: '#1f6fd1' }} />
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: theme.textPrimary }}>{stats.total}</div>
              <div className="text-xs font-medium" style={{ color: theme.textSecondary }}>Total Images</div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl transition-all hover:scale-105 duration-300" style={{
          background: theme.cardBg,
          border: `1px solid ${theme.borderColor}`,
          boxShadow: darkMode 
            ? '0 8px 32px rgba(0, 0, 0, 0.4)' 
            : '0 8px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.08)'
        }}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg" style={{ background: 'rgba(34, 197, 94, 0.15)' }}>
              <MapPin className="w-6 h-6" style={{ color: '#22c55e' }} />
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: theme.textPrimary }}>{stats.cities}</div>
              <div className="text-xs font-medium" style={{ color: theme.textSecondary }}>Cities</div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl transition-all hover:scale-105 duration-300" style={{
          background: theme.cardBg,
          border: `1px solid ${theme.borderColor}`,
          boxShadow: darkMode 
            ? '0 8px 32px rgba(0, 0, 0, 0.4)' 
            : '0 8px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.08)'
        }}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg" style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
              <Filter className="w-6 h-6" style={{ color: '#f59e0b' }} />
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: theme.textPrimary }}>{stats.filtered}</div>
              <div className="text-xs font-medium" style={{ color: theme.textSecondary }}>Filtered</div>
            </div>
          </div>
        </div>
      </div>

      {}
      <div className="p-5 rounded-xl" style={{
        background: theme.cardBg,
        border: `1px solid ${theme.borderColor}`,
        boxShadow: darkMode 
          ? '0 8px 32px rgba(0, 0, 0, 0.4)' 
          : '0 8px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.08)'
      }}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: theme.textSecondary }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by location or description..."
              className="w-full pl-12 pr-4 py-3 rounded-lg outline-none transition-all"
              style={{
                background: theme.inputBg,
                color: theme.textPrimary,
                border: `1px solid ${theme.borderColor}`,
                boxShadow: darkMode 
                  ? 'none' 
                  : '0 1px 2px rgba(0, 0, 0, 0.05)'
              }}
            />
          </div>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-4 py-3 rounded-lg outline-none cursor-pointer"
            style={{
              background: theme.inputBg,
              color: theme.textPrimary,
              border: `1px solid ${theme.borderColor}`,
              minWidth: '180px',
              boxShadow: darkMode 
                ? 'none' 
                : '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}
          >
            <option value="all">All Cities</option>
            {cities.filter(c => c !== "all").map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 text-sm" style={{ color: theme.textSecondary }}>
          Showing <span className="font-bold" style={{ color: theme.textPrimary }}>{filteredData.length}</span> of <span className="font-bold" style={{ color: theme.textPrimary }}>{documentationData.length}</span> images
        </div>
      </div>

      {}
      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p style={{ color: theme.textSecondary }}>Loading documentation...</p>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="text-center py-20 rounded-xl" style={{
          background: theme.cardBg,
          border: `1px solid ${theme.borderColor}`,
          boxShadow: darkMode 
            ? 'none' 
            : '0 4px 12px rgba(0, 0, 0, 0.05)'
        }}>
          <ImageIcon className="w-16 h-16 mx-auto mb-4" style={{ color: theme.textSecondary }} />
          <h3 className="text-xl font-bold mb-2" style={{ color: theme.textPrimary }}>No images found</h3>
          <p style={{ color: theme.textSecondary }}>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginatedData.map((item) => (
              <div
                key={item.id}
                className="rounded-xl overflow-hidden transition-all hover:scale-[1.02] cursor-pointer"
                style={{
                  background: theme.cardBg,
                  border: `1px solid ${theme.borderColor}`,
                  boxShadow: darkMode 
                    ? '0 8px 32px rgba(0, 0, 0, 0.4)' 
                    : '0 4px 20px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.08)'
                }}
                onClick={() => setSelectedImage(item)}
              >
                {}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.description}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {}
                  <div className="absolute top-3 left-3">
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ 
                        background: '#1f6fd1', 
                        color: '#ffffff'
                      }}
                    >
                      {item.category}
                    </span>
                  </div>

                  {}
                  <div className="absolute bottom-3 right-3">
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/30">
                      <Calendar className="w-3 h-3 text-white" />
                      <span className="text-xs font-semibold text-white">
                        {new Date(item.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" style={{ color: '#1f6fd1' }} />
                    <h3 className="text-base font-bold truncate" style={{ color: theme.textPrimary }}>
                      {item.city}
                    </h3>
                  </div>
                  <p className="text-sm font-semibold mb-1 truncate" style={{ color: theme.textPrimary }}>
                    {item.location}
                  </p>
                  <p className="text-xs line-clamp-2" style={{ color: theme.textSecondary }}>
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <PaginationBar
            darkMode={darkMode}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            rangeStart={startIndex + 1}
            rangeEnd={Math.min(endIndex, filteredData.length)}
            totalCount={filteredData.length}
            itemLabel="images"
          />
        </>
      )}

      {}
      {selectedImage && (
        <Modal onClose={() => setSelectedImage(null)}>
          <ModalPanel maxWidth="max-w-4xl" className="rounded-2xl">
          <div
            style={{
              background: theme.cardBg,
              boxShadow: darkMode 
                ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' 
                : '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
              border: `1px solid ${theme.borderColor}`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {}
            <div className="sticky top-0 p-6 border-b flex items-center justify-between" style={{ 
              background: theme.cardBg,
              borderColor: theme.borderColor,
              boxShadow: darkMode 
                ? 'none' 
                : '0 1px 3px rgba(0, 0, 0, 0.05)'
            }}>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                  <MapPin className="w-6 h-6" style={{ color: '#1f6fd1' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
                    {selectedImage.city} - {selectedImage.location}
                  </h2>
                  <p className="text-sm flex items-center gap-2" style={{ color: theme.textSecondary }}>
                    <Calendar className="w-4 h-4" />
                    {new Date(selectedImage.date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2.5 rounded-xl transition-all hover:scale-110"
                style={{ 
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444'
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {}
            <div className="relative">
              <img
                src={selectedImage.image}
                alt={selectedImage.description}
                className="w-full h-auto max-h-[60vh] object-contain"
                style={{ background: theme.sectionBg }}
              />
            </div>

            {}
            <div className="p-6 border-t" style={{ borderColor: theme.borderColor }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{
                        background: '#1f6fd1',
                        color: '#ffffff'
                      }}
                    >
                      {selectedImage.category}
                    </span>
                    {selectedImage.unitCode && (
                      <span className="text-xs font-mono" style={{ color: theme.textSecondary }}>
                        {selectedImage.unitCode}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold mb-1" style={{ color: theme.textSecondary }}>
                    Description
                  </p>
                  <p className="text-base" style={{ color: theme.textPrimary }}>
                    {selectedImage.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {!readOnly && selectedImage.imageRecordId && (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-4 py-2 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2 border"
                      style={{
                        borderColor: "rgba(239, 68, 68, 0.35)",
                        color: "#ef4444",
                        background: "rgba(239, 68, 68, 0.08)",
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = selectedImage.image;
                      link.download = `${selectedImage.unitCode || 'image'}.jpg`;
                      link.click();
                    }}
                    className="px-4 py-2 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2"
                    style={{
                      background: 'linear-gradient(135deg, #1f6fd1 0%, #2563eb 100%)',
                      color: '#ffffff',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                    }}
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          </div>
          </ModalPanel>
        </Modal>
      )}

      {showUploadModal && (
        <Modal onClose={() => !uploading && setShowUploadModal(false)}>
          <ModalPanel maxWidth="max-w-lg" className="rounded-2xl">
            <div
              style={{
                background: theme.cardBg,
                border: `1px solid ${theme.borderColor}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.borderColor }}>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: theme.textPrimary }}>
                    Upload documentation photo
                  </h2>
                  <p className="text-xs mt-1" style={{ color: theme.textSecondary }}>
                    Saved to Supabase bucket <span className="font-mono">starbooks-images</span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 rounded-xl"
                  style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-2" style={{ color: theme.textSecondary }}>
                    STARBOOKS unit *
                  </label>
                  <select
                    value={uploadForm.unitId}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, unitId: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                    style={{
                      background: theme.inputBg,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.borderColor}`,
                    }}
                  >
                    <option value="">Select unit…</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {(unit.institution_name || unit.location || "Unit")} — {unit.municipality}, {unit.province}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2" style={{ color: theme.textSecondary }}>
                    Category
                  </label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                    style={{
                      background: theme.inputBg,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.borderColor}`,
                    }}
                  >
                    {IMAGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2" style={{ color: theme.textSecondary }}>
                    Caption (optional)
                  </label>
                  <input
                    type="text"
                    value={uploadForm.caption}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, caption: e.target.value }))}
                    placeholder="e.g. Kiosk installation at library entrance"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                    style={{
                      background: theme.inputBg,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.borderColor}`,
                    }}
                  />
                </div>

                <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: theme.textPrimary }}>
                  <input
                    type="checkbox"
                    checked={uploadForm.isPrimary}
                    onChange={(e) => setUploadForm((prev) => ({ ...prev, isPrimary: e.target.checked }))}
                    className="rounded"
                  />
                  Set as primary photo for this unit
                </label>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2" style={{ color: theme.textSecondary }}>
                    Image file * (max 10 MB)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFilePick}
                    className="w-full text-sm"
                    style={{ color: theme.textSecondary }}
                  />
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="mt-3 w-full max-h-40 object-cover rounded-xl border"
                      style={{ borderColor: theme.borderColor }}
                    />
                  )}
                </div>

                {uploadError && (
                  <p className="text-sm rounded-xl px-3 py-2" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
                    {uploadError}
                  </p>
                )}

                <LoadingButton
                  loading={uploading}
                  onClick={handleUpload}
                  className="w-full px-4 py-3 rounded-xl text-sm font-bold"
                  icon={Upload}
                >
                  Upload to bucket
                </LoadingButton>
              </div>
            </div>
          </ModalPanel>
        </Modal>
      )}

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => !deleting && setShowDeleteConfirm(false)}
        onConfirm={handleDeleteImage}
        title="Delete image?"
        description="This removes the photo from storage and documentation. This cannot be undone."
        confirmText={deleting ? "Deleting…" : "Delete"}
        darkMode={darkMode}
      />
    </div>
  );
};
