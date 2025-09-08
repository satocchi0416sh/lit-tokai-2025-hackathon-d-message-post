import { LoadingProps } from "@/types/common";

export default function LoadingSpinner({
  message = "読み込み中...",
}: LoadingProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f8fafc",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "32px",
            height: "32px",
            border: "3px solid #e2e8f0",
            borderTop: "3px solid #3b82f6",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 16px",
          }}
        ></div>
        <div
          style={{
            color: "#64748b",
            fontSize: "18px",
          }}
        >
          {message}
        </div>
      </div>
    </div>
  );
}
