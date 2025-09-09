import { ButtonProps } from "@/types/common";

const variants = {
  primary: {
    backgroundColor: "#3b82f6",
    color: "white",
    hoverColor: "#2563eb",
  },
  secondary: {
    backgroundColor: "#6b7280",
    color: "white",
    hoverColor: "#4b5563",
  },
  danger: {
    backgroundColor: "#dc2626",
    color: "white",
    hoverColor: "#b91c1c",
  },
  success: {
    backgroundColor: "#10b981",
    color: "white",
    hoverColor: "#059669",
  },
};

const sizes = {
  sm: {
    padding: "6px 12px",
    fontSize: "12px",
  },
  md: {
    padding: "10px 20px",
    fontSize: "14px",
  },
  lg: {
    padding: "12px 24px",
    fontSize: "16px",
  },
};

export default function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  size = "md",
  style = {},
}: ButtonProps) {
  const variantStyle = variants[variant];
  const sizeStyle = sizes[size];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variantStyle,
        ...sizeStyle,
        border: "none",
        borderRadius: "8px",
        fontWeight: "600",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        transition: "all 0.2s",
        ...style,
      }}
      onMouseOver={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = variantStyle.hoverColor;
        }
      }}
      onMouseOut={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = variantStyle.backgroundColor;
        }
      }}
    >
      {children}
    </button>
  );
}
