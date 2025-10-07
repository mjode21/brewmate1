// src/components/UI.tsx
import React from 'react';

export function Card({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <div className={`card ${className}`} style={style}>{children}</div>;
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { className?: string; };
export function Button({ children, className = '', ...props }: BtnProps) {
  return <button className={`btn ${className}`} {...props}>{children}</button>;
}
export function ButtonPrimary({ children, className = '', ...props }: BtnProps) {
  return <button className={`btn btn-primary ${className}`} {...props}>{children}</button>;
}
export function ButtonOutline({ children, className = '', ...props }: BtnProps) {
  return <button className={`btn btn-outline ${className}`} {...props}>{children}</button>;
}
