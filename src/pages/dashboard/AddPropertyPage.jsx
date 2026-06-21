import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

// ── constants ──────────────────────────────────────────────────────────────────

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

const INITIAL_FORM = {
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
  images: [], // File objects
  imagePreviews: [], // data URLs for preview
};

// ── helpers ────────────────────────────────────────────────────────────────────

const fieldError = (errors, field) => errors[field]?.[0] ?? null;

// ── sub-components ─────────────────────────────────────────────────────────────

function StepIndicator({ current, total }) {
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
                className={`
                w-9 h-9 rounded-full flex items-center justify-center transition-all
                ${done ? 'bg-forest-600 text-white' : ''}
                ${
                  active
                    ? 'bg-forest-600 text-white ring-4 ring-forest-100'
                    : ''
                }
                ${!done && !active ? 'bg-cream-100 text-gray-400' : ''}
              `}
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

const inputCls = (error) =>
  `w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors
  ${
    error
      ? 'border-red-300 focus:ring-red-400'
      : 'border-cream-300 focus:ring-forest-500'
  }`;

// ── Step 1: Basic Info ─────────────────────────────────────────────────────────

function Step1({ form, onChange, errors }) {
  return (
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
            onChange={onChange}
            placeholder="e.g. Spacious 2BR Apartment in Nkubu"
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
                  onChange({ target: { name: 'property_type', value } })
                }
                className={`
                  flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all
                  ${
                    form.property_type === value
                      ? 'border-forest-600 bg-forest-50 text-forest-700 ring-2 ring-forest-200'
                      : 'border-cream-300 text-gray-600 hover:border-forest-300 hover:bg-cream-50'
                  }
                `}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field
          label="Description"
          error={fieldError(errors, 'description')}
          hint="Describe what makes your property special — views, location, unique features."
        >
          <textarea
            name="description"
            value={form.description}
            onChange={onChange}
            rows={4}
            placeholder="A peaceful 2-bedroom apartment overlooking the Meru hills, walking distance to Nkubu Market…"
            className={inputCls(fieldError(errors, 'description'))}
          />
        </Field>
      </div>
    </SectionCard>
  );
}

// ── Step 2: Location ───────────────────────────────────────────────────────────

function Step2({ form, onChange, errors }) {
  return (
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
            onChange={onChange}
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
          hint="e.g. Next to Nkubu KCB, off Meru-Nkubu Road"
        >
          <input
            type="text"
            name="address"
            value={form.address}
            onChange={onChange}
            placeholder="Street, landmark, or directions"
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
              onChange={onChange}
              placeholder="-0.0547"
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
              onChange={onChange}
              placeholder="37.6496"
              step="any"
              className={inputCls(fieldError(errors, 'longitude'))}
            />
          </Field>
        </div>

        <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
          <MapPin size={16} className="mt-0.5 shrink-0" />
          <p>
            Coordinates help tenants find your property on the map. You can find
            them on{' '}
            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noreferrer"
              className="underline font-medium"
            >
              Google Maps
            </a>{' '}
            by right-clicking your location.
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

// ── Step 3: Details & Pricing ──────────────────────────────────────────────────

function Step3({ form, onChange, errors }) {
  const isHotel = form.property_type === 'hotel_room';
  const needsBeds = !['commercial'].includes(form.property_type);

  return (
    <div className="space-y-5">
      <SectionCard title="Property Details" icon={Building}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {needsBeds && (
            <>
              <Field label="Bedrooms" error={fieldError(errors, 'bedrooms')}>
                <input
                  type="number"
                  name="bedrooms"
                  value={form.bedrooms}
                  onChange={onChange}
                  min="0"
                  placeholder="2"
                  className={inputCls(fieldError(errors, 'bedrooms'))}
                />
              </Field>
              <Field label="Bathrooms" error={fieldError(errors, 'bathrooms')}>
                <input
                  type="number"
                  name="bathrooms"
                  value={form.bathrooms}
                  onChange={onChange}
                  min="0"
                  placeholder="1"
                  className={inputCls(fieldError(errors, 'bathrooms'))}
                />
              </Field>
            </>
          )}
          <Field label="Max Guests" error={fieldError(errors, 'max_guests')}>
            <input
              type="number"
              name="max_guests"
              value={form.max_guests}
              onChange={onChange}
              min="1"
              placeholder="4"
              className={inputCls(fieldError(errors, 'max_guests'))}
            />
          </Field>
          <Field label="Area (sq ft)" error={fieldError(errors, 'area_sqft')}>
            <input
              type="number"
              name="area_sqft"
              value={form.area_sqft}
              onChange={onChange}
              placeholder="800"
              className={inputCls(fieldError(errors, 'area_sqft'))}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Pricing" icon={DollarSign}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field
            label="Monthly Rent (KES)"
            required={!isHotel}
            error={fieldError(errors, 'price_per_month')}
            hint="Leave blank if rental only"
          >
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                KES
              </span>
              <input
                type="number"
                name="price_per_month"
                value={form.price_per_month}
                onChange={onChange}
                placeholder="15,000"
                className={`${inputCls(
                  fieldError(errors, 'price_per_month')
                )} pl-12`}
              />
            </div>
          </Field>

          <Field
            label="Nightly Rate (KES)"
            required={isHotel}
            error={fieldError(errors, 'price_per_night')}
            hint="For short stays / hotel rooms"
          >
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                KES
              </span>
              <input
                type="number"
                name="price_per_night"
                value={form.price_per_night}
                onChange={onChange}
                placeholder="3,500"
                className={`${inputCls(
                  fieldError(errors, 'price_per_night')
                )} pl-12`}
              />
            </div>
          </Field>
        </div>

        {(form.price_per_month || form.price_per_night) && (
          <div className="mt-4 p-4 bg-forest-50 border border-forest-100 rounded-xl">
            <p className="text-sm font-medium text-forest-700 mb-1">
              Pricing summary
            </p>
            <div className="flex gap-6 text-sm text-forest-600">
              {form.price_per_month && (
                <span>
                  Monthly:{' '}
                  <strong>
                    KES {Number(form.price_per_month).toLocaleString('en-KE')}
                  </strong>
                </span>
              )}
              {form.price_per_night && (
                <span>
                  Nightly:{' '}
                  <strong>
                    KES {Number(form.price_per_night).toLocaleString('en-KE')}
                  </strong>
                </span>
              )}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ── Step 4: Amenities ──────────────────────────────────────────────────────────

function Step4({ form, onChange }) {
  const toggle = (key) => {
    const current = form.amenities;
    const next = current.includes(key)
      ? current.filter((a) => a !== key)
      : [...current, key];
    onChange({ target: { name: 'amenities', value: next } });
  };

  return (
    <SectionCard title="Amenities" icon={CheckSquare}>
      <p className="text-sm text-gray-500 mb-5">
        Select all amenities your property offers. Accurate listings attract
        better tenants.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AMENITIES_LIST.map(({ key, label, icon: Icon }) => {
          const active = form.amenities.includes(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all
                ${
                  active
                    ? 'border-forest-600 bg-forest-50 text-forest-700 font-medium'
                    : 'border-cream-300 text-gray-600 hover:border-forest-300'
                }
              `}
            >
              <Icon
                size={16}
                className={active ? 'text-forest-600' : 'text-gray-400'}
              />
              {label}
              {active && (
                <CheckSquare size={13} className="ml-auto text-forest-500" />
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
  );
}

// ── Step 5: Photos ─────────────────────────────────────────────────────────────

function Step5({ form, onChange, errors }) {
  const fileInputRef = useRef(null);

  const handleFiles = (files) => {
    const validFiles = Array.from(files).filter((f) => {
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

    if (form.images.length + validFiles.length > 10) {
      toast.error('Maximum 10 photos allowed');
      return;
    }

    const previews = validFiles.map((f) => URL.createObjectURL(f));
    onChange({
      target: { name: 'images', value: [...form.images, ...validFiles] },
    });
    onChange({
      target: {
        name: 'imagePreviews',
        value: [...form.imagePreviews, ...previews],
      },
    });
  };

  const removeImage = (idx) => {
    URL.revokeObjectURL(form.imagePreviews[idx]);
    onChange({
      target: {
        name: 'images',
        value: form.images.filter((_, i) => i !== idx),
      },
    });
    onChange({
      target: {
        name: 'imagePreviews',
        value: form.imagePreviews.filter((_, i) => i !== idx),
      },
    });
  };

  return (
    <SectionCard title="Photos" icon={Image}>
      <p className="text-sm text-gray-500 mb-5">
        Upload up to 10 photos. The first photo will be used as the cover image.
        Max 5MB per photo.
      </p>

      {/* upload zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors mb-5
          ${
            fieldError(errors, 'images')
              ? 'border-red-300 bg-red-50'
              : 'border-cream-300 hover:border-forest-400 hover:bg-forest-50'
          }
        `}
      >
        <Upload size={28} className="mx-auto mb-3 text-gray-400" />
        <p className="text-sm font-medium text-gray-700">
          Drop photos here or{' '}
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
      {fieldError(errors, 'images') && (
        <p className="text-xs text-red-500 -mt-3 mb-4">
          {fieldError(errors, 'images')}
        </p>
      )}

      {/* previews */}
      {form.imagePreviews.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {form.imagePreviews.map((src, idx) => (
            <div key={idx} className="relative group aspect-square">
              <img
                src={src}
                alt={`Photo ${idx + 1}`}
                className="w-full h-full object-cover rounded-xl border border-cream-200"
              />
              {idx === 0 && (
                <span className="absolute top-1 left-1 text-[10px] bg-forest-600 text-white px-1.5 py-0.5 rounded font-medium">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

// ── main page ──────────────────────────────────────────────────────────────────

export default function AddPropertyPage() {
  const navigate = useNavigate();
  const { token } = useAuthContext();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Client-side validation per step
  const validateStep = () => {
    const errs = {};
    if (step === 1) {
      if (!form.title.trim()) errs.title = ['Title is required'];
      if (!form.property_type) errs.property_type = ['Select a property type'];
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

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);

    try {
      const payload = new FormData();

      // Scalar fields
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
        if (form[f] !== '' && form[f] !== null && form[f] !== undefined) {
          payload.append(f, form[f]);
        }
      });

      // Amenities as JSON array
      payload.append('amenities', JSON.stringify(form.amenities));

      // Images
      form.images.forEach((file, i) => {
        payload.append(`images[${i}]`, file);
      });

      const res = await fetch(`${API_URL}/properties`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }, // no Content-Type — let browser set multipart boundary
        body: payload,
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 422) {
          setErrors(data.errors ?? {});
          // Jump back to first step with an error
          const errFields = Object.keys(data.errors ?? {});
          const stepFieldMap = {
            1: ['title', 'property_type', 'description'],
            2: ['address', 'sub_location', 'latitude', 'longitude'],
            3: [
              'bedrooms',
              'bathrooms',
              'max_guests',
              'price_per_month',
              'price_per_night',
            ],
            4: ['amenities'],
            5: ['images'],
          };
          for (let s = 1; s <= 5; s++) {
            if (errFields.some((f) => stepFieldMap[s].includes(f))) {
              setStep(s);
              break;
            }
          }
          toast.error('Please fix the highlighted errors');
          return;
        }
        throw new Error(data.message ?? 'Failed to create property');
      }

      toast.success('Property listed successfully! 🎉');
      navigate(`/dashboard/my-listings`);
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">List a Property</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Fill in your property details to start receiving inquiries from
          tenants in Meru.
        </p>
      </div>

      <StepIndicator current={step} total={STEPS.length} />

      {/* step content */}
      <div className="mb-8">
        {step === 1 && (
          <Step1 form={form} onChange={handleChange} errors={errors} />
        )}
        {step === 2 && (
          <Step2 form={form} onChange={handleChange} errors={errors} />
        )}
        {step === 3 && (
          <Step3 form={form} onChange={handleChange} errors={errors} />
        )}
        {step === 4 && <Step4 form={form} onChange={handleChange} />}
        {step === 5 && (
          <Step5 form={form} onChange={handleChange} errors={errors} />
        )}
      </div>

      {/* navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={step === 1 ? () => navigate('/dashboard/properties') : back}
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
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold hover:bg-forest-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Listing…
                </>
              ) : (
                'Publish Listing'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
