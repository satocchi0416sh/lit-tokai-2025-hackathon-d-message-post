import { useAudioStreaming } from "@/hooks/useAudioStreaming";
import Button from "./ui/Button";

interface AudioStreamingRecorderProps {
  mentorId: string;
  apiUrl: string;
  onUploadComplete?: () => void;
  onError?: (error: Error) => void;
  disabled?: boolean;
}

export default function AudioStreamingRecorder({
  mentorId,
  apiUrl,
  onUploadComplete,
  onError,
  disabled = false,
}: AudioStreamingRecorderProps) {
  const {
    isRecording,
    isUploading,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    isSupported,
  } = useAudioStreaming({
    mentorId,
    apiUrl,
    onUploadComplete,
    onError,
  });

  if (!isSupported) {
    return (
      <div
        style={{
          padding: "20px",
          backgroundColor: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          color: "#dc2626",
        }}
      >
        <p>このブラウザは音声録音をサポートしていません。</p>
      </div>
    );
  }

  const handleMouseDown = () => {
    if (!disabled && !isUploading) {
      startRecording();
    }
  };

  const handleMouseUp = () => {
    if (isRecording) {
      stopRecording();
    }
  };

  const handleMouseLeave = () => {
    if (isRecording) {
      stopRecording();
    }
  };

  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        borderRadius: "12px",
        padding: "24px",
        border: "1px solid var(--border)",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
        textAlign: "center",
      }}
    >
      <h3
        style={{
          fontSize: "18px",
          fontWeight: "600",
          color: "var(--foreground)",
          margin: "0 0 16px 0",
        }}
      >
        リアルタイム音声メッセージ
      </h3>

      {error && (
        <div
          style={{
            padding: "12px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "6px",
            color: "#dc2626",
            marginBottom: "16px",
            fontSize: "14px",
          }}
        >
          エラー: {error}
        </div>
      )}

      <div style={{ marginBottom: "16px" }}>
        <button
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleMouseDown}
          onTouchEnd={handleMouseUp}
          disabled={disabled || isUploading}
          style={{
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            border: "none",
            backgroundColor: isRecording ? "#ef4444" : "#059669",
            color: "white",
            fontSize: "24px",
            cursor: disabled || isUploading ? "not-allowed" : "pointer",
            opacity: disabled || isUploading ? 0.6 : 1,
            transform: isRecording ? "scale(1.05)" : "scale(1)",
            transition: "all 0.2s",
            boxShadow: isRecording
              ? "0 8px 25px rgba(239, 68, 68, 0.3)"
              : "0 4px 15px rgba(5, 150, 105, 0.2)",
            userSelect: "none",
          }}
        >
          {isRecording ? "🔴" : "🎤"}
        </button>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <p
          style={{
            color: "var(--muted)",
            fontSize: "14px",
            margin: "0",
          }}
        >
          {isRecording
            ? "録音中... ボタンを離すと送信されます"
            : isUploading
              ? "アップロード中..."
              : "ボタンを長押しして録音開始"}
        </p>
      </div>

      {isRecording && (
        <Button
          onClick={cancelRecording}
          variant="secondary"
          size="sm"
          style={{ marginTop: "12px" }}
        >
          キャンセル
        </Button>
      )}

      {isUploading && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "8px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              width: "16px",
              height: "16px",
              border: "2px solid #059669",
              borderTop: "2px solid transparent",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          ></div>
          <span style={{ color: "#059669", fontSize: "14px" }}>
            音声を処理中...
          </span>
        </div>
      )}

      <div
        style={{
          marginTop: "16px",
          fontSize: "12px",
          color: "var(--muted)",
        }}
      >
        ストリーミング録音により、リアルタイムで音声が送信されます
      </div>
    </div>
  );
}
