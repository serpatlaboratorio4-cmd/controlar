import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { SectionId } from '../types/serpat';

export type AssistantPose =
  | 'saludar'
  | 'explicar'
  | 'cronograma'
  | 'lista'
  | 'hallazgos'
  | 'informe'
  | 'graficas'
  | 'preguntas';

export function getPoseForSection(section: SectionId): AssistantPose {
  switch (section) {
    case 'Inicio':
      return 'saludar';
    case 'Conoce SERPAT':
    case 'Presentación del manual':
    case 'Conoce el manual de auditorías':
    case 'Relación con otros manuales':
      return 'explicar';
    case 'Planificación de auditorías':
    case 'Cronograma de auditorías':
      return 'cronograma';
    case 'Ejecución de auditorías':
    case 'Lista de verificación':
      return 'lista';
    case 'Hallazgos y no conformidades':
    case 'Planes de mejoramiento':
      return 'hallazgos';
    case 'Evaluación del auditor':
    case 'Informes de auditoría':
    case 'Mis documentos':
      return 'informe';
    case 'Cuadro de mando integral':
      return 'graficas';
    case 'Capacitación interactiva':
      return 'preguntas';
  }
}

interface Assistant3DProps {
  pose: AssistantPose;
  isSpeaking: boolean;
  compact?: boolean;
  model3DUrl?: string;
}

/**
 * Componente 3D del Asistente Virtual SERPAT (bata azul institucional).
 * - Si se configura una URL GLB/GLTF compatible, renderiza <model-viewer> 3D interactivo.
 * - De lo contrario, renderiza el personaje 3D estilizado de SERPAT con animaciones fluidas
 *   de parpadeo, movimiento de manos, postura por módulo y sincronización labial al hablar.
 */
export const Assistant3D: React.FC<Assistant3DProps> = ({
  pose,
  isSpeaking,
  compact = false,
  model3DUrl,
}) => {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlinking(true);
      const t = setTimeout(() => setBlinking(false), 160);
      return () => clearTimeout(t);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  if (model3DUrl && (model3DUrl.endsWith('.glb') || model3DUrl.endsWith('.gltf'))) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        {React.createElement('model-viewer', {
          src: model3DUrl,
          alt: 'Asistente Virtual 3D SERPAT',
          'auto-rotate': true,
          'camera-controls': true,
          autoplay: true,
          style: { width: '100%', height: compact ? '160px' : '420px' },
        })}
      </div>
    );
  }

  // Animated body rotation/tilt per pose
  const bodyTilt =
    pose === 'saludar'
      ? { y: [0, -6, 0], rotate: [0, 1, 0] }
      : pose === 'graficas'
        ? { y: [0, -4, 0], rotate: [0, -2, 0] }
        : { y: [0, -5, 0], rotate: [0, 1.2, 0] };

  const armAnimation =
    pose === 'saludar'
      ? { rotate: [0, -18, 6, -16, 0] }
      : pose === 'graficas' || pose === 'cronograma'
        ? { rotate: [-12, -24, -12] }
        : { rotate: [0, -6, 0] };

  return (
    <motion.div
      animate={bodyTilt}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative flex items-center justify-center select-none ${
        compact ? 'w-32 h-36' : 'w-full max-w-[440px] h-auto'
      }`}
    >
      {/* 3D Depth Shadow */}
      {!compact && (
        <div
          className="absolute inset-8 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.28) 0%, rgba(14, 116, 180, 0.1) 52%, transparent 74%)',
          }}
        />
      )}

      <svg
        viewBox="0 0 380 410"
        className="w-full h-auto drop-shadow-[0_18px_28px_rgba(7,59,112,0.18)]"
        role="img"
        aria-label="Asistente Virtual 3D SERPAT con bata azul"
      >
        <defs>
          {/* 3D Blue Coat Shading */}
          <linearGradient id="blueCoat" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#1e88e5" />
            <stop offset="50%" stopColor="#0e5fa8" />
            <stop offset="100%" stopColor="#073b70" />
          </linearGradient>
          <linearGradient id="blueCoatLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#63c9f5" />
            <stop offset="100%" stopColor="#1976d2" />
          </linearGradient>
          <linearGradient id="innerShirt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dbeafe" />
          </linearGradient>
          <radialGradient id="skin3D" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde0c8" />
            <stop offset="68%" stopColor="#efc2a3" />
            <stop offset="100%" stopColor="#d9a180" />
          </radialGradient>
          <linearGradient id="hair3D" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a372d" />
            <stop offset="100%" stopColor="#261a14" />
          </linearGradient>
          <linearGradient id="turqProp" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="190" cy="392" rx="108" ry="12" fill="rgba(7, 59, 112, 0.14)" />

        {/* Contextual 3D Scene Prop Behind/Beside Assistant */}
        {pose === 'graficas' && (
          <g transform="translate(244, 64)">
            <rect x="0" y="0" width="114" height="86" rx="12" fill="#ffffff" stroke="#7dd3fc" strokeWidth="2.5" />
            <text x="12" y="20" fontSize="9" fontWeight="800" fill="#073b70">CUADRO DE MANDO</text>
            <rect x="14" y="54" width="16" height="22" rx="3" fill="#16a34a" />
            <rect x="38" y="42" width="16" height="34" rx="3" fill="#0878ce" />
            <rect x="62" y="30" width="16" height="46" rx="3" fill="#14b8a6" />
            <rect x="86" y="48" width="16" height="28" rx="3" fill="#f59e0b" />
          </g>
        )}

        {pose === 'cronograma' && (
          <g transform="translate(248, 66)">
            <rect x="0" y="0" width="110" height="84" rx="12" fill="#ffffff" stroke="#7dd3fc" strokeWidth="2.5" />
            <rect x="0" y="0" width="110" height="24" rx="12" fill="#0878ce" />
            <text x="55" y="16" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">CRONOGRAMA</text>
            <rect x="14" y="34" width="44" height="8" rx="4" fill="#38bdf8" />
            <rect x="28" y="48" width="52" height="8" rx="4" fill="#f59e0b" />
            <rect x="18" y="62" width="60" height="8" rx="4" fill="#16a34a" />
          </g>
        )}

        {pose === 'hallazgos' && (
          <g transform="translate(260, 74)">
            <circle cx="38" cy="38" r="30" fill="#ffffff" stroke="#0878ce" strokeWidth="4" />
            <circle cx="38" cy="38" r="21" fill="#eff8ff" />
            <path d="M38 25 L38 41" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            <circle cx="38" cy="49" r="2.5" fill="#dc2626" />
            <line x1="60" y1="60" x2="82" y2="82" stroke="#073b70" strokeWidth="7" strokeLinecap="round" />
          </g>
        )}

        {pose === 'preguntas' && (
          <g transform="translate(262, 64)">
            <rect x="0" y="0" width="84" height="72" rx="14" fill="url(#turqProp)" />
            <text x="42" y="47" textAnchor="middle" fontSize="36" fontWeight="900" fill="#ffffff">?</text>
          </g>
        )}

        {/* Torso / Blue Lab Coat */}
        <path
          d="M110 176 C110 148, 145 138, 186 138 C227 138, 262 148, 262 176 L282 372 L90 372 Z"
          fill="url(#blueCoat)"
          stroke="#063360"
          strokeWidth="2"
        />

        {/* White Dress Shirt + Teal Tie */}
        <polygon points="158,142 214,142 186,262" fill="url(#innerShirt)" />
        <polygon points="180,152 192,152 196,232 186,248 176,232" fill="#0ea5e9" />

        {/* Coat Lapels */}
        <polygon points="158,142 132,184 156,256 178,260" fill="url(#blueCoatLight)" opacity="0.92" />
        <polygon points="214,142 240,184 216,256 194,260" fill="url(#blueCoatLight)" opacity="0.92" />

        {/* SERPAT Pocket Badge */}
        <rect x="210" y="198" width="44" height="18" rx="5" fill="#ffffff" stroke="#7dd3fc" strokeWidth="1.2" />
        <text x="232" y="210" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#073b70">
          SerPAT
        </text>

        {/* Animated Left Arm (waving / pointing) */}
        <motion.g
          style={{ transformOrigin: '115px 175px' }}
          animate={armAnimation}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M114 166 L54 202 C40 212, 42 232, 60 234 L94 224 L126 198 Z"
            fill="url(#blueCoat)"
            stroke="#063360"
            strokeWidth="2"
          />
          <circle cx="48" cy="214" r="17" fill="url(#skin3D)" />
          {/* Hand gesture fingers */}
          <path
            d="M36 202 L26 188 M44 198 L40 182 M53 198 L54 184"
            stroke="#e0aa89"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Right Arm + Clipboard / Document */}
        <path
          d="M258 168 L294 242 L266 286 L236 270 L254 222 Z"
          fill="url(#blueCoat)"
          stroke="#063360"
          strokeWidth="2"
        />

        {/* Clipboard / Checklist / Report Prop */}
        <g transform="translate(184, 232) rotate(-7)">
          <rect x="0" y="0" width="96" height="122" rx="11" fill="#063564" stroke="#63c9f5" strokeWidth="2" />
          <rect x="30" y="-8" width="36" height="15" rx="5" fill="#93c5fd" />
          <rect x="10" y="18" width="76" height="92" rx="6" fill="#ffffff" />
          <text x="48" y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#073b70">
            {pose === 'informe' ? 'FO-CA-03' : pose === 'lista' ? 'FO-CA-02' : 'SerPAT'}
          </text>
          <line x1="18" y1="50" x2="78" y2="50" stroke="#7dd3fc" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="18" y1="64" x2="70" y2="64" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="18" y1="78" x2="62" y2="78" stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="65" cy="92" r="10" fill="#dcfce7" />
          <path d="M60 92 L64 96 L71 88" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
        </g>

        <circle cx="268" cy="276" r="16" fill="url(#skin3D)" />

        {/* Neck */}
        <rect x="166" y="118" width="40" height="32" rx="14" fill="url(#skin3D)" />

        {/* 3D Head */}
        <rect x="142" y="28" width="88" height="104" rx="42" fill="url(#skin3D)" />
        {/* Ears */}
        <ellipse cx="140" cy="80" rx="7" ry="13" fill="#e5b394" />
        <ellipse cx="232" cy="80" rx="7" ry="13" fill="#e5b394" />

        {/* Hair */}
        <path
          d="M139 66 C135 28, 160 12, 188 14 C218 16, 236 30, 233 66 C225 46, 208 38, 186 40 C164 42, 148 48, 139 66 Z"
          fill="url(#hair3D)"
        />

        {/* Eyebrows */}
        <path d="M156 64 Q166 59 175 64" fill="none" stroke="#3b2820" strokeWidth="3" strokeLinecap="round" />
        <path d="M197 64 Q207 59 216 64" fill="none" stroke="#3b2820" strokeWidth="3" strokeLinecap="round" />

        {/* Eyes with natural blinking animation */}
        <g style={{ transformOrigin: '186px 76px', transform: blinking ? 'scaleY(0.1)' : 'scaleY(1)', transition: 'transform 90ms ease' }}>
          <ellipse cx="166" cy="76" rx="5.5" ry="6" fill="#1e293b" />
          <ellipse cx="206" cy="76" rx="5.5" ry="6" fill="#1e293b" />
          <circle cx="168" cy="74" r="1.8" fill="#ffffff" />
          <circle cx="208" cy="74" r="1.8" fill="#ffffff" />
        </g>

        {/* Nose */}
        <path d="M186 76 L183 92 L190 94" fill="none" stroke="#c88d6c" strokeWidth="2.3" strokeLinecap="round" />

        {/* Animated Mouth when speaking */}
        {isSpeaking ? (
          <motion.ellipse
            cx="186"
            cy="106"
            rx="10"
            ry="4"
            fill="#8c3b32"
            animate={{ ry: [2, 6.5, 3, 7, 2] }}
            transition={{ duration: 0.45, repeat: Infinity }}
          />
        ) : (
          <path d="M172 104 Q186 115 200 104" fill="none" stroke="#8c4a3e" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    </motion.div>
  );
};
