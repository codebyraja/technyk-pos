import { useDispatch } from "react-redux";
import { openModal as openModalAction } from "../redux/store/modalSlice";

const useAppModal = () => {
  const dispatch = useDispatch();

  const openModal = (modalType, modalProps = {}, modalOptions = {}) => {
    dispatch(
      openModalAction({
        name: modalType,
        payload: modalProps,
        options: modalOptions,
      }),
    );
  };

  return { openModal };
};

export default useAppModal;
