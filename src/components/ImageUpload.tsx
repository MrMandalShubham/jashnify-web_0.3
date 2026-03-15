'use client'

import { CldUploadWidget } from 'next-cloudinary'
import { FiUpload } from 'react-icons/fi'
import toast from 'react-hot-toast'

interface ImageUploadProps {
    onUpload: (url: string) => void
    disabled?: boolean
    buttonText?: string
}

export default function ImageUpload({ onUpload, disabled, buttonText = 'Upload Photo' }: ImageUploadProps) {
    const handleSuccess = (result: any) => {
        if (result?.info?.secure_url) {
            onUpload(result.info.secure_url)
            toast.success('Image uploaded successfully! 📸')
        }
    }

    return (
        <CldUploadWidget
            onSuccess={handleSuccess}
            uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'jashnify_uploads'}
            options={{
                maxFiles: 1,
                resourceType: 'image',
                clientAllowedFormats: ['jpg', 'png', 'jpeg', 'webp'],
                maxFileSize: 5000000 // 5MB
            }}
        >
            {({ open }) => (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => open?.()}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '9px 18px', background: '#242424',
                        border: '1px solid #333', borderRadius: '10px',
                        color: '#FFFFFF', fontSize: '13px', fontWeight: '600',
                        cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'Poppins, sans-serif',
                        marginBottom: '6px',
                        opacity: disabled ? 0.7 : 1
                    }}
                    onMouseEnter={e => !disabled && (e.currentTarget.style.borderColor = '#FF6B00')}
                    onMouseLeave={e => !disabled && (e.currentTarget.style.borderColor = '#333')}
                >
                    <FiUpload size={14} /> {buttonText}
                </button>
            )}
        </CldUploadWidget>
    )
}
