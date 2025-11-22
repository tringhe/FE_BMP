import React, { useContext, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { commentService } from "~/apis/commentService";
import Loading from "~/components/Loading/Loading";
import { ToastifyContext } from "~/contexts/ToastifyProvider";
import { showConfirmToast } from "~/utils/showConfirmToast";

// 1. Import thư viện Rating (Hiển thị sao)
import { Rating } from "@smastrom/react-rating";
import "@smastrom/react-rating/style.css";

const CommentCustom = ({ item, userInfo, setIsResetComment }) => {
  const { toast } = useContext(ToastifyContext);
  const [isLoading, setIsLoading] = useState(false);

  // 2. Logic hiển thị tên thông minh (Ưu tiên tên lưu trong review -> user details -> username)
  const displayName = 
      item.name || // Tên lưu cứng lúc đánh giá (quan trọng nhất)
      item.userDetails?.name || 
      item.userDetails?.username || 
      item.username || 
      "Khách hàng";

  const handDeleteComment = (commentId) => {
    showConfirmToast({
      message: "Are you sure delete this comment?",
      onConfirm: () => {
        if (!commentId || !userInfo) return;
        const data = { commentId, userId: userInfo._id };
        commentService
          .deleteComment(data)
          .then((res) => {
            setIsLoading(true);
            setTimeout(() => {
              setIsLoading(false);
              setIsResetComment((prev) => !prev);
              if (res.data.success) {
                toast.success(res.data.message);
              } else {
                toast.warning(res.data.message);
              }
            }, 1000);
          })
          .catch((err) => {
            console.log(err);
          });
      }
    });
  };

  return (
    <>
      {isLoading && <Loading />}
      <div className="flex space-x-4 p-4 border-b hover:bg-gray-50 transition duration-300 rounded-md">
        
        {/* Avatar chữ cái đầu */}
        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-600 flex-shrink-0 border">
            {displayName.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1">
            {/* Header: Tên + Sao + Ngày */}
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="font-bold text-lg text-gray-800">{displayName}</h2>
                    
                    {/* 3. Hiển thị số sao (Read only) */}
                    <div style={{ maxWidth: 90 }} className="my-1">
                        <Rating value={item.rating || 5} readOnly />
                    </div>

                    <p className="text-xs text-gray-400">
                    {new Date(item.createdAt || item.createAt).toLocaleDateString("vi-VN", {
                        day: "2-digit", month: "2-digit", year: "numeric"
                    })}{" "}
                    {new Date(item.createdAt || item.createAt).toLocaleTimeString("vi-VN", {hour: '2-digit', minute:'2-digit'})}
                    </p>
                </div>

                {/* Delete Button (Chỉ hiện nếu đúng chủ hoặc admin) */}
                {userInfo && (userInfo._id === item.userId || userInfo.role === 'admin') && (
                    <button
                        onClick={() => handDeleteComment(item._id)}
                        className="text-gray-400 hover:text-red-600 p-2 transition"
                        title="Delete"
                    >
                        <AiOutlineDelete size={20} />
                    </button>
                )}
            </div>

            {/* Comment Content */}
            <p className="mt-2 text-gray-700">{item.comment}</p>
        </div>
      </div>
    </>
  );
};

export default CommentCustom;