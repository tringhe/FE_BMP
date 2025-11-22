import React, { useContext, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import InputNumberCustom from "~/pages/Cart/component/InputNumberCustom/InputNumberCustom";
import Button from "~/components/Button/Button";
import { BsCart3 } from "react-icons/bs";
import { TfiReload } from "react-icons/tfi";

import { iconArr } from "~/assets/ContentArrProject/Footer/MenuAndIcon";
import { IoIosArrowDown } from "react-icons/io";
import { useAddToCart } from "~/hooks/useAddToCart";
import FavoriteItemAnimation from "../../../components/FavoriteItemAnimation/FavoriteItemAnimation";

import { Fancybox } from "@fancyapps/ui/dist/fancybox/";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import { useStransferToVND } from "~/hooks/useStransferToVND";
import { StoreContext } from "~/contexts/StoreProvider";
import { commentService } from "~/apis/commentService";
import CommentCustom from "./CommentCustom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { ToastifyContext } from "~/contexts/ToastifyProvider";
import Loading from "~/components/Loading/Loading";

// 1. Import thư viện Rating
import { Rating } from "@smastrom/react-rating";
import "@smastrom/react-rating/style.css";

const MainContentDetail = ({ product }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isResetComment, setIsResetComment] = useState(false);
  const [listComment, setListComment] = useState([]);
  const [isShowInfo, setIsShowInfo] = useState(false);
  const [isShowRating, setIsShowRating] = useState(true); // Mặc định mở tab đánh giá
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  
  // 2. Thêm state lưu số sao người dùng chọn (Mặc định 5)
  const [ratingValue, setRatingValue] = useState(5);

  const { formatVND } = useStransferToVND();
  const { toast } = useContext(ToastifyContext);
  const { userInfo } = useContext(StoreContext);
  const {
    image = [], name = "", size: sizes = [], brand = "", category = "",
    price = 0, description = "", _id = ""
  } = product || {};

  const { handleAddToCart } = useAddToCart(product, selectedSize, quantity);

  useEffect(() => {
    try { Fancybox.bind("[data-fancybox]", {}); } catch (err) {}
  }, []);

  useEffect(() => {
    if (!_id) return;
    commentService.findAllCommentByProductId(_id)
      .then((res) => {
        // Kiểm tra kỹ dữ liệu trả về
        if (res?.data && Array.isArray(res.data)) {
          setListComment(res.data);
        } else if (Array.isArray(res)) {
           setListComment(res); // Trường hợp Redis trả về mảng trực tiếp
        } else {
          setListComment([]);
        }
      })
      .catch(() => setListComment([]));
  }, [isResetComment, _id]);

  const formik = useFormik({
    initialValues: { review: "" },
    validationSchema: Yup.object({
      review: Yup.string().required("Please type your reviews!")
    }),
    onSubmit: (values) => {
      if (!userInfo) {
          toast.warning("Please login!");
          return;
      }

      // 3. Chuẩn bị dữ liệu đầy đủ gửi Backend
      const data = {
        userId: userInfo._id,
        productId: _id,
        comment: values.review,
        rating: ratingValue, // Gửi số sao
        name: userInfo.name || userInfo.username || "Khách hàng", // Gửi tên để hiển thị
        email: userInfo.email || ""
      };

      setIsLoading(true);
      commentService.createNew(data)
        .then((res) => {
          setTimeout(() => {
            setIsLoading(false);
            toast.success(res.data?.message || "Review submitted!");
            setIsResetComment((prev) => !prev); // Reload lại list
            formik.resetForm();
            setRatingValue(5); // Reset sao về 5
          }, 1000);
        })
        .catch((err) => {
          setIsLoading(false);
          console.log(err);
          // Hiển thị lỗi cụ thể (ví dụ: Chưa mua hàng)
          toast.error(err.response?.data?.message || "Failed to submit review");
        });
    }
  });

  return (
    <>
      {isLoading && <Loading />}
      <div className="flex flex-wrap xl:flex-nowrap gap-10">
        {/* --- PHẦN ẢNH SẢN PHẨM --- */}
        <div className="w-full xl:w-2/5">
          <div className="grid grid-cols-2 gap-3">
            {image.map((image, i) => (
              <div key={i} className="overflow-hidden rounded relative group">
                <a href={image} data-fancybox data-caption={name}>
                  <img src={image} className="w-full h-auto object-cover rounded transform transition-transform duration-500 ease-in-out group-hover:scale-105 cursor-zoom-in"/>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* --- PHẦN THÔNG TIN CHI TIẾT --- */}
        <div className="w-full xl:w-3/5 flex flex-col space-y-3">
          <h2 className="text-3xl">{name}</h2>
          <p className="text-xl">{formatVND(price)}</p>
          <p>{description}</p>

          {/* Size Selection */}
          <div>
            <p>Size {selectedSize}</p>
            <div className="mt-3 space-x-1">
              {sizes.map((item) => (
                <button key={item} onClick={() => setSelectedSize(item)}
                  className={`px-3 py-1 border text-xs transition ${selectedSize === item ? "border-black bg-black text-white" : "border-gray-300 hover:border-black"}`}>
                  {item}
                </button>
              ))}
            </div>
            <AnimatePresence>
              {selectedSize && (
                <motion.button key="clear-btn" type="button" onClick={() => setSelectedSize(null)}
                  className="text-sm" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>
                  Clear
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Add to Cart */}
          <div className="flex items-center space-x-5">
            <div><InputNumberCustom defaultValue={{ quantity, cartId: _id }} setQuantity={setQuantity} /></div>
            <div className="w-full">
              <Button onClick={handleAddToCart} w="w-full" content={<div className="flex items-center space-x-3"><BsCart3 /><p>ADD TO CART</p></div>} />
            </div>
          </div>

          <div className="flex items-center space-x-3"><div className="border-t w-full"></div><p>OR</p><div className="border-t w-full"></div></div>
          <div className="flex items-center space-x-3">
            <div className="relative flex justify-center items-center border rounded-full"><FavoriteItemAnimation product={product} p3="p-3" /></div>
            <span className="border p-3 cursor-pointer rounded-full"><TfiReload /></span>
          </div>

          <div className="border px-20">
            <h2 className="text-center -translate-y-3 bg-white text-xl">GURANTED <span className="text-green-500">SAFE</span> CHECKOUT</h2>
            <div className="flex justify-center items-center gap-5 mb-5 text-5xl">{iconArr.map((item, index) => <span key={index}>{item}</span>)}</div>
          </div>
          <h2 className="text-center mt-3">Your Payment is 100% Secure</h2>

          <div className="flex space-x-3"><p>SKU:</p><p className="text-third">{_id.slice(-5)}</p></div>
          <div className="flex space-x-3"><p>Category:</p><p className="text-third">{category}</p></div>
          <div className="flex space-x-3"><p>Brand:</p><p className="text-third">{brand}</p></div>

          {/* Additional Info Toggle */}
          <div>
            <div className="bg-gray-200 flex space-x-3 items-center px-2 py-1 cursor-pointer" onClick={() => setIsShowInfo(!isShowInfo)}>
              <span className={`transition-transform duration-500 ease-in-out ${isShowInfo ? "-rotate-180" : "rotate-0"}`}><IoIosArrowDown /></span>
              <h2>ADDITIONAL INFORMATION</h2>
            </div>
            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isShowInfo ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
              <table className="w-full text-third"><tbody><tr className="border-b h-20"><td>Size</td><td>{sizes.join(", ")}</td></tr></tbody></table>
            </div>
          </div>

          {/* --- RATING SECTION (PHẦN ĐÁNH GIÁ) --- */}
          <div>
            <div className="bg-gray-200 flex space-x-3 items-center px-2 py-1 cursor-pointer" onClick={() => setIsShowRating(!isShowRating)}>
              <span className={`transition-transform duration-500 ease-in-out ${isShowRating ? "-rotate-180" : "rotate-0"}`}><IoIosArrowDown /></span>
              <h2>Rating reviews ({listComment ? listComment.length : 0})</h2>
            </div>

            <div className={`py-10 flex flex-col text-lg space-y-5 transition-all duration-500 ease-in-out overflow-hidden ${isShowRating ? "max-h-[1500px] opacity-100" : "max-h-0 opacity-0"}`}>
              <h2 className="border-b pb-5">Reviews</h2>
              {listComment && listComment.length > 0 ? (
                listComment.map((item) => (
                  <CommentCustom key={item._id} item={item} userInfo={userInfo} setIsResetComment={setIsResetComment} />
                ))
              ) : (
                <p className="text-third">There are no reviews yet.</p>
              )}

              {userInfo ? (
                <div className="mt-10">
                  {listComment && listComment.length === 0 && (
                     <p className="pb-2 text-lg font-bold">Be the first to review “{name}”</p>
                  )}
                  <p className="text-sm text-gray-500 mb-5">Your email address will not be published. Required fields are marked *</p>

                  <form onSubmit={formik.handleSubmit}>
                    <div className="flex flex-col space-y-5">
                      
                      {/* 4. Ô chọn sao */}
                      <div>
                        <label className="block font-bold mb-2">Your rating <span className="text-red-500">*</span></label>
                        <div style={{ maxWidth: 150 }}>
                            <Rating value={ratingValue} onChange={setRatingValue} />
                        </div>
                      </div>

                      {/* Ô nhập nội dung */}
                      <div>
                        <label className="block font-bold mb-2">Your review <span className="text-red-500">*</span></label>
                        <textarea
                          className="border w-full p-5 text-lg outline-none focus:border-black"
                          name="review" rows={5}
                          value={formik.values.review}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                        />
                        {formik.touched.review && formik.errors.review && <p className="text-red-500 text-sm mt-1">{formik.errors.review}</p>}
                      </div>

                      <div><Button type="submit" content={"SUBMIT"} /></div>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="mt-5 p-4 bg-gray-100 text-center rounded"><p>Please login to review this item!</p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MainContentDetail;