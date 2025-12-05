import { JSX } from 'preact';
import { Icon } from './Icon';

interface ActionButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  fullWidth?: boolean;
}

export function ActionButton({ 
  icon, 
  label, 
  onClick, 
  disabled = false, 
  primary = false,
  fullWidth = false 
}: ActionButtonProps): JSX.Element {
  const className = [
    'action-btn',
    primary && 'action-btn--primary',
    fullWidth && 'action-btn--full',
  ].filter(Boolean).join(' ');

  return (
    <button 
      className={className} 
      onClick={onClick} 
      disabled={disabled}
      title={label}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}

interface ActionGridProps {
  children: JSX.Element | JSX.Element[];
}

export function ActionGrid({ children }: ActionGridProps): JSX.Element {
  return <div className="actions-grid">{children}</div>;
}
