
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  className = '',
  inputClassName = '',
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`password-input-wrap ${className}`}>
      <input
        {...props}
        className={inputClassName}
        type={visible ? 'text' : 'password'}
      />

      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible(prev => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible
          ? <EyeOff size={18} />
          : <Eye size={18} />
        }
      </button>
    </div>
  );
}
