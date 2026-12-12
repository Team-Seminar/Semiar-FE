import { useState } from "react";
import "../css/Form.css";
import Button from "./common/Button";
import Dialog from "./common/Dialog";
import FormMessage from "./common/FormMessage";

// 예약 정보를 다시 확인하고 삭제를 요청하는 팝업이다.
function DeleteReservationDialog({ reservation, onClose, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");

    try {
      await onDelete(reservation.id);
      onClose();
    } catch (requestError) {
      setError(
        requestError.message || "예약 삭제 처리에 실패했습니다.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      onClose={onClose}
      eyebrow="Delete Reservation"
      title="예약 삭제"
      isBusy={isDeleting}
    >
      <p>
        {reservation.name}님의 {reservation.time}교시 예약을 삭제할까요?
      </p>

      <div className="form-actions">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={isDeleting}
        >
          취소
        </Button>
        <Button
          variant="danger"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? "삭제 중..." : "삭제하기"}
        </Button>
      </div>

      <FormMessage type="error">{error}</FormMessage>
    </Dialog>
  );
}

export default DeleteReservationDialog;
