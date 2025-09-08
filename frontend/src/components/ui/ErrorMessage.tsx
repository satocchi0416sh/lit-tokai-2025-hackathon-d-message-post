import { ErrorProps } from "@/types/common";
import Button from "./Button";

export default function ErrorMessage({ message, onRetry }: ErrorProps) {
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
      <div style={{ textAlign: "center", maxWidth: "400px", padding: "20px" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>😵</div>
        <h2
          style={{
            color: "#1e293b",
            fontSize: "20px",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          エラーが発生しました
        </h2>
        <p
          style={{
            color: "#64748b",
            fontSize: "14px",
            marginBottom: "20px",
            lineHeight: "1.5",
          }}
        >
          {message}
        </p>
        {onRetry && (
          <Button onClick={onRetry} variant="primary">
            再試行
          </Button>
        )}
      </div>
    </div>
  );
}
