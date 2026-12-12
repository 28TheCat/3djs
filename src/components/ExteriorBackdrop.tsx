import './exterior-backdrop.css';

export default function ExteriorBackdrop() {
  return (
    <div className="exterior-backdrop" aria-hidden="true">
      <div className="exterior-backdrop__ridge exterior-backdrop__ridge--far" />
      <div className="exterior-backdrop__ridge exterior-backdrop__ridge--middle" />
      <div className="exterior-backdrop__ridge exterior-backdrop__ridge--near" />
    </div>
  );
}
