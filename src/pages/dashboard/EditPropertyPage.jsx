import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Upload,
  X,
  MapPin,
  Home,
  Bath,
  Bed,
  Building,
  DollarSign,
  Users,
  Image,
  CheckSquare,
  ChevronRight,
  Loader2,
  Wifi,
  Car,
  Droplets,
  Zap,
  ShieldCheck,
  Wind,
  Tv,
  Coffee,
  Dumbbell,
  Trees,
  Star,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

// ── constants (same as AddPropertyPage) ───────────────────────────────────────

const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment', icon: Building },
  { value: 'house', label: 'House', icon: Home },
  { value: 'bedsitter', label: 'Bedsitter', icon: Bed },
  { value: 'single_room', label: 'Single Room', icon: Bed },
  { value: 'hotel_room', label: 'Hotel Room', icon: Star },
  { value: 'commercial', label: 'Commercial', icon: Building },
];

const MERU_LOCATIONS = [
  'Meru Town',
  'Nkubu',
  'Kaaga',
  'Maua',
  'Timau',
  'Mitunguu',
  'Mikinduri',
  'Kianjai',
  'Githongo',
  'Laare',
  'Igoji',
  'Kibirichia',
  'Chuka',
  'Mwimbi',
  'Other',
];

const AMENITIES_LIST = [
  { key: 'wifi', label: 'WiFi', icon: Wifi },
  { key: 'parking', label: 'Parking', icon: Car },
  { key: 'water', label: 'Running Water', icon: Droplets },
  { key: 'electricity', label: 'Electricity', icon: Zap },
  { key: 'security', label: 'Security', icon: ShieldCheck },
  { key: 'ac', label: 'Air Conditioning', icon: Wind },
  { key: 'tv', label: 'Cable TV', icon: Tv },
  { key: 'kitchen', label: 'Kitchen', icon: Coffee },
  { key: 'gym', label: 'Gym', icon: Dumbbell },
  { key: 'garden', label: 'Garden', icon: Trees },
];

const STEPS = [
  { id: 1, label: 'Basic Info', icon: Home },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Details', icon: Building },
  { id: 4, label: 'Amenities', icon: CheckSquare },
  { id: 5, label: 'Photos', icon: Image },
];

// ── helpers ────────────────────────────────────────────────────────────────────

const fieldError = (errors, field) => errors[field]?.[0] ?? null;
const inputCls = (error) =>
  `w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors ${
    error
      ? 'border-red-300 focus:ring-red-400'
      : 'border-cream-300 focus:ring-forest-500'
  }`;

// ── shared sub-components ──────────────────────────────────────────────────────

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-1 mb-8">
      {STEPS.map((step, i) => {
        const done = current > step.id;
        const active = current === step.id;
        const Icon = step.icon;
        return (
          <div key={step.id} className="flex items-center gap-1 flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all
                ${done ? 'bg-forest-600 text-white' : ''}
                ${
                  active
                    ? 'bg-forest-600 text-white ring-4 ring-forest-100'
                    : ''
                }
                ${!done && !active ? 'bg-cream-100 text-gray-400' : ''}`}
              >
                {done ? <CheckSquare size={15} /> : <Icon size={15} />}
              </div>
              <span
                className={`text-[10px] font-medium hidden sm:block ${
                  active ? 'text-forest-700' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`h-0.5 flex-1 mb-4 transition-colors ${
                  done ? 'bg-forest-600' : 'bg-cream-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-cream-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-cream-100 bg-cream-50">
        <div className="p-1.5 bg-forest-100 rounded-lg">
          <Icon size={18} className="text-forest-700" />
        </div>
        <h3 className="font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Field({ label, error, required, children, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// ── Step 5 for Edit: manages existing + new images ─────────────────────────────

function EditPhotosStep({
  existingImages,
  onRemoveExisting,
  newFiles,
  newPreviews,
  onAddFiles,
  onRemoveNew,
  errors,
}) {
  const fileInputRef = useRef(null);

  const handleFiles = (files) => {
    const valid = Array.from(files).filter((f) => {
      if (!f.type.startsWith('image/')) {
        toast.error(`${f.name} is not an image`);
        return false;
      }
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} exceeds 5MB`);
        return false;
      }
      return true;
    });
    const total = existingImages.length + newFiles.length + valid.length;
    if (total > 10) {
      toast.error('Maximum 10 photos allowed');
      return;
    }
    onAddFiles(valid);
  };

  return (
    <SectionCard title="Photos" icon={Image}>
      <p className="text-sm text-gray-500 mb-5">
        Remove unwanted photos or add new ones. The first photo is the cover.
        Max 10 total, 5MB each.
      </p>

      {/* Existing images */}
      {existingImages.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
            Current Photos
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {existingImages.map((url, idx) => (
              <div key={url} className="relative group aspect-square">
                <img
                  src={url}
                  alt=""
                  className="w-full h-full object-cover rounded-xl border border-cream-200"
                />
                {idx === 0 && (
                  <span className="absolute top-1 left-1 text-[10px] bg-forest-600 text-white px-1.5 py-0.5 rounded font-medium">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveExisting(url)}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New images */}
      {newPreviews.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
            New Photos
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {newPreviews.map((src, idx) => (
              <div key={idx} className="relative group aspect-square">
                <img
                  src={src}
                  alt=""
                  className="w-full h-full object-cover rounded-xl border border-forest-200"
                />
                <span className="absolute top-1 left-1 text-[10px] bg-terra-500 text-white px-1.5 py-0.5 rounded font-medium">
                  New
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveNew(idx)}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors border-cream-300 hover:border-forest-400 hover:bg-forest-50"
      >
        <Upload size={28} className="mx-auto mb-3 text-gray-400" />
        <p className="text-sm font-medium text-gray-700">
          Drop new photos here or{' '}
          <span className="text-forest-600 underline">browse</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG, WEBP — up to 5MB each
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </SectionCard>
  );
}

// ── Delete confirmation modal ──────────────────────────────────────────────────

function DeleteModal({ title, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-full">
            <AlertTriangle size={22} className="text-red-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Delete Property</h2>
        </div>
        <p className="text-gray-600 text-sm mb-2">
          Are you sure you want to delete <strong>"{title}"</strong>?
        </p>
        <p className="text-red-500 text-xs mb-6">
          This will permanently remove the listing and all its photos. This
          cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-cream-300 rounded-xl text-sm text-gray-600 hover:bg-cream-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {loading ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export default function EditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthContext();

  const [step, setStep] = useState(1);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errors, setErrors] = useState({});

  // Form state
  const [form, setForm] = useState({
    title: '',
    property_type: 'apartment',
    description: '',
    address: '',
    sub_location: 'Meru Town',
    latitude: '',
    longitude: '',
    bedrooms: '',
    bathrooms: '',
    max_guests: '',
    area_sqft: '',
    price_per_month: '',
    price_per_night: '',
    amenities: [],
  });

  // Photo state — separate existing URLs from new File objects
  const [existingImages, setExistingImages] = useState([]); // URLs already on server
  const [removedImages, setRemovedImages] = useState([]); // URLs to delete on save
  const [newFiles, setNewFiles] = useState([]); // new File objects
  const [newPreviews, setNewPreviews] = useState([]); // blob URLs for preview

  // Fetch existing property
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/properties/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();

        setForm({
          title: data.title ?? '',
          property_type: data.property_type ?? 'apartment',
          description: data.description ?? '',
          address: data.address ?? '',
          sub_location: data.sub_location ?? 'Meru Town',
          latitude: data.latitude ?? '',
          longitude: data.longitude ?? '',
          bedrooms: data.bedrooms ?? '',
          bathrooms: data.bathrooms ?? '',
          max_guests: data.max_guests ?? '',
          area_sqft: data.area_sqft ?? '',
          price_per_month: data.price_per_month ?? '',
          price_per_night: data.price_per_night ?? '',
          amenities: Array.isArray(data.amenities) ? data.amenities : [],
        });
        setExistingImages(data.images ?? []);
      } catch {
        toast.error('Failed to load property');
        navigate('/dashboard/properties');
      } finally {
        setFetching(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Photo handlers
  const handleRemoveExisting = (url) => {
    setExistingImages((prev) => prev.filter((u) => u !== url));
    setRemovedImages((prev) => [...prev, url]);
  };

  const handleAddFiles = (files) => {
    const previews = files.map((f) => URL.createObjectURL(f));
    setNewFiles((prev) => [...prev, ...files]);
    setNewPreviews((prev) => [...prev, ...previews]);
  };

  const handleRemoveNew = (idx) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  // Validation
  const validateStep = () => {
    const errs = {};
    if (step === 1) {
      if (!form.title.trim()) errs.title = ['Title is required'];
    }
    if (step === 2) {
      if (!form.address.trim()) errs.address = ['Address is required'];
    }
    if (step === 3) {
      const isHotel = form.property_type === 'hotel_room';
      if (!isHotel && !form.price_per_month)
        errs.price_per_month = ['Monthly price is required'];
      if (isHotel && !form.price_per_night)
        errs.price_per_night = ['Nightly rate is required for hotel rooms'];
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length));
  };
  const back = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 1));
  };

  // Save (PUT /api/properties/:id)
  const handleSave = async () => {
    if (!validateStep()) return;
    setSaving(true);

    try {
      const payload = new FormData();
      payload.append('_method', 'PUT'); // Laravel method spoofing

      const fields = [
        'title',
        'description',
        'property_type',
        'address',
        'sub_location',
        'latitude',
        'longitude',
        'bedrooms',
        'bathrooms',
        'max_guests',
        'area_sqft',
        'price_per_month',
        'price_per_night',
      ];
      fields.forEach((f) => {
        if (form[f] !== '' && form[f] != null) payload.append(f, form[f]);
      });

      payload.append('amenities', JSON.stringify(form.amenities));

      // Images to remove
      removedImages.forEach((url) => payload.append('remove_images[]', url));

      // New images
      newFiles.forEach((file, i) => payload.append(`new_images[${i}]`, file));

      const res = await fetch(`${API_URL}/properties/${id}`, {
        method: 'POST', // POST + _method=PUT for FormData
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 422) {
          setErrors(data.errors ?? {});
          toast.error('Please fix the highlighted errors');
          return;
        }
        throw new Error(data.message ?? 'Failed to update property');
      }

      toast.success('Property updated successfully!');
      navigate('/dashboard/properties');
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/properties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      toast.success('Property deleted');
      navigate('/dashboard/properties');
    } catch {
      toast.error('Failed to delete property');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (fetching)
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 bg-cream-100 rounded w-1/3" />
        <div className="h-64 bg-cream-100 rounded-2xl" />
      </div>
    );

  return (
    <>
      {showDeleteModal && (
        <DeleteModal
          title={form.title}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
          loading={deleting}
        />
      )}

      <div className="p-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Edit Listing</h1>
            <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
              {form.title}
            </p>
          </div>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm hover:bg-red-50 transition"
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>

        <StepIndicator current={step} />

        {/* Step content */}
        <div className="mb-8">
          {step === 1 && (
            <SectionCard title="Basic Information" icon={Home}>
              <div className="space-y-5">
                <Field
                  label="Property Title"
                  required
                  error={fieldError(errors, 'title')}
                >
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    className={inputCls(fieldError(errors, 'title'))}
                  />
                </Field>
                <Field
                  label="Property Type"
                  required
                  error={fieldError(errors, 'property_type')}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PROPERTY_TYPES.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          handleChange({
                            target: { name: 'property_type', value },
                          })
                        }
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all
                          ${
                            form.property_type === value
                              ? 'border-forest-600 bg-forest-50 text-forest-700 ring-2 ring-forest-200'
                              : 'border-cream-300 text-gray-600 hover:border-forest-300 hover:bg-cream-50'
                          }`}
                      >
                        <Icon size={16} /> {label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field
                  label="Description"
                  error={fieldError(errors, 'description')}
                >
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    className={inputCls(fieldError(errors, 'description'))}
                  />
                </Field>
              </div>
            </SectionCard>
          )}

          {step === 2 && (
            <SectionCard title="Location" icon={MapPin}>
              <div className="space-y-5">
                <Field
                  label="Sub-location / Area"
                  required
                  error={fieldError(errors, 'sub_location')}
                >
                  <select
                    name="sub_location"
                    value={form.sub_location}
                    onChange={handleChange}
                    className={inputCls(fieldError(errors, 'sub_location'))}
                  >
                    {MERU_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Full Address"
                  required
                  error={fieldError(errors, 'address')}
                >
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    className={inputCls(fieldError(errors, 'address'))}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field
                    label="Latitude"
                    error={fieldError(errors, 'latitude')}
                    hint="Optional — for map pin"
                  >
                    <input
                      type="number"
                      name="latitude"
                      value={form.latitude}
                      onChange={handleChange}
                      step="any"
                      className={inputCls(fieldError(errors, 'latitude'))}
                    />
                  </Field>
                  <Field
                    label="Longitude"
                    error={fieldError(errors, 'longitude')}
                    hint="Optional — for map pin"
                  >
                    <input
                      type="number"
                      name="longitude"
                      value={form.longitude}
                      onChange={handleChange}
                      step="any"
                      className={inputCls(fieldError(errors, 'longitude'))}
                    />
                  </Field>
                </div>
              </div>
            </SectionCard>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <SectionCard title="Property Details" icon={Building}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Field
                    label="Bedrooms"
                    error={fieldError(errors, 'bedrooms')}
                  >
                    <input
                      type="number"
                      name="bedrooms"
                      value={form.bedrooms}
                      onChange={handleChange}
                      min="0"
                      className={inputCls(fieldError(errors, 'bedrooms'))}
                    />
                  </Field>
                  <Field
                    label="Bathrooms"
                    error={fieldError(errors, 'bathrooms')}
                  >
                    <input
                      type="number"
                      name="bathrooms"
                      value={form.bathrooms}
                      onChange={handleChange}
                      min="0"
                      className={inputCls(fieldError(errors, 'bathrooms'))}
                    />
                  </Field>
                  <Field
                    label="Max Guests"
                    error={fieldError(errors, 'max_guests')}
                  >
                    <input
                      type="number"
                      name="max_guests"
                      value={form.max_guests}
                      onChange={handleChange}
                      min="1"
                      className={inputCls(fieldError(errors, 'max_guests'))}
                    />
                  </Field>
                  <Field
                    label="Area (sq ft)"
                    error={fieldError(errors, 'area_sqft')}
                  >
                    <input
                      type="number"
                      name="area_sqft"
                      value={form.area_sqft}
                      onChange={handleChange}
                      className={inputCls(fieldError(errors, 'area_sqft'))}
                    />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard title="Pricing" icon={DollarSign}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field
                    label="Monthly Rent (KES)"
                    error={fieldError(errors, 'price_per_month')}
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        KES
                      </span>
                      <input
                        type="number"
                        name="price_per_month"
                        value={form.price_per_month}
                        onChange={handleChange}
                        className={`${inputCls(
                          fieldError(errors, 'price_per_month')
                        )} pl-12`}
                      />
                    </div>
                  </Field>
                  <Field
                    label="Nightly Rate (KES)"
                    error={fieldError(errors, 'price_per_night')}
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        KES
                      </span>
                      <input
                        type="number"
                        name="price_per_night"
                        value={form.price_per_night}
                        onChange={handleChange}
                        className={`${inputCls(
                          fieldError(errors, 'price_per_night')
                        )} pl-12`}
                      />
                    </div>
                  </Field>
                </div>
              </SectionCard>
            </div>
          )}

          {step === 4 && (
            <SectionCard title="Amenities" icon={CheckSquare}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {AMENITIES_LIST.map(({ key, label, icon: Icon }) => {
                  const active = form.amenities.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? form.amenities.filter((a) => a !== key)
                          : [...form.amenities, key];
                        handleChange({
                          target: { name: 'amenities', value: next },
                        });
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all
                        ${
                          active
                            ? 'border-forest-600 bg-forest-50 text-forest-700 font-medium'
                            : 'border-cream-300 text-gray-600 hover:border-forest-300'
                        }`}
                    >
                      <Icon
                        size={16}
                        className={active ? 'text-forest-600' : 'text-gray-400'}
                      />
                      {label}
                      {active && (
                        <CheckSquare
                          size={13}
                          className="ml-auto text-forest-500"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {form.amenities.length > 0 && (
                <p className="text-xs text-forest-600 mt-4 font-medium">
                  {form.amenities.length} amenit
                  {form.amenities.length === 1 ? 'y' : 'ies'} selected
                </p>
              )}
            </SectionCard>
          )}

          {step === 5 && (
            <EditPhotosStep
              existingImages={existingImages}
              onRemoveExisting={handleRemoveExisting}
              newFiles={newFiles}
              newPreviews={newPreviews}
              onAddFiles={handleAddFiles}
              onRemoveNew={handleRemoveNew}
              errors={errors}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={
              step === 1 ? () => navigate('/dashboard/properties') : back
            }
            className="px-5 py-2.5 border border-cream-300 rounded-xl text-sm text-gray-600 hover:bg-cream-50 transition-colors"
          >
            {step === 1 ? 'Cancel' : '← Back'}
          </button>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">
              Step {step} of {STEPS.length}
            </span>
            {step < STEPS.length ? (
              <button
                type="button"
                onClick={next}
                className="flex items-center gap-2 px-6 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold hover:bg-forest-700 transition-colors"
              >
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold hover:bg-forest-700 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Saving…
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
