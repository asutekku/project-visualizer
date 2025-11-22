import React from 'react';
import { Button, ButtonProps } from '../UI/Button';
import styles from './ToggleButton.module.css';

export interface ToggleButtonProps extends Omit<ButtonProps, 'variant'> {
  active: boolean;
  label: string;
  icon?: string;
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({
  active,
  label,
  icon,
  className = '',
  ...props
}) => {
  const classNames = [
    styles.toggleButton,
    active ? styles.active : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <Button
      variant={active ? 'primary' : 'secondary'}
      className={classNames}
      {...props}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{label}</span>
    </Button>
  );
};