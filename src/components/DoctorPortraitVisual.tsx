interface DoctorPortraitVisualProps {
  doctorId: string;
  specialtyCode: string;
}

export function DoctorPortraitVisual({ doctorId, specialtyCode }: DoctorPortraitVisualProps) {
  return (
    <div className="doctor-portrait">
      <img
        className="doctor-portrait__photo"
        src={new URL(`../assets/${doctorId}.jpg`, import.meta.url).href}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className="doctor-portrait__badge liquid-glass">{specialtyCode}</span>
    </div>
  );
}
