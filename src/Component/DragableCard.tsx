import React, { useState } from "react";
import { Draggable } from "react-beautiful-dnd";
import { useForm } from "react-hook-form";
import styled from "styled-components";

const Card = styled.div<{ $isDragging: boolean }>`
  background-color: ${(props) =>
    props.$isDragging ? "#74b9ff" : props.theme.cardColor};
  box-shadow: ${(props) =>
    props.$isDragging ? "1px 2px 5px rgba(0,0,0,0.3)" : "none"};
  border-radius: 5px;
  padding: 10px 10px;
  margin-bottom: 5px;
  transition: background-color 0.3s ease-in-out;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
`;

const ToDoText = styled.span<{ $isDone: boolean }>`
  text-decoration: ${(props) => (props.$isDone ? "line-through" : "none")};
  color: ${(props) => (props.$isDone ? "#b2bec3" : "inherit")};
`;

const DeleteBTN = styled.button`
  border: none;
  cursor: pointer;
`;

const EditBTN = styled.button`
  border: none;
  cursor: pointer;
`;

interface IDraggableCardProps {
  // props에 대한 type 정의
  toDoId: number;
  toDoText: string;
  index: number;
  onDeleteClick: (toDoId: number) => void; // 함수를 prop으로 받기 때문에 타입 정의(인자:숫자, 아무것도 반환하지 않음)
  onUpdateClick: (toDoId: number, newText: string) => void;
  isDone: boolean; // 취소선 구현을 위해 isDone prop을 받도록 interface수정
}

interface IForm {
  newText: string;
}

function DragableCard({
  toDoId,
  toDoText,
  index,
  onDeleteClick,
  onUpdateClick,
  isDone,
}: IDraggableCardProps) {
  const [isEditing, setIsEditing] = useState(false); //수정모드를 위한 상태 추가
  const { register, reset, handleSubmit } = useForm<IForm>({
    defaultValues: { newText: toDoText }, //기존의 텍스트를 기본값으로 설정
  });
  const onEditSubmit = ({ newText }: IForm) => {
    onUpdateClick(toDoId, newText); //부모 함수를 호출해 상태를 업데이트
    setIsEditing(false); //수정 종료
    reset({ newText: "" }); // form 제출 후 값을 초기화
  };
  //부모로부터 필요한 prop을 컴포넌트에 인자에 넣음,
  return (
    <Draggable draggableId={toDoId + ""} index={index}>
      {(magic, snapshot) => (
        <Card
          $isDragging={snapshot.isDragging}
          ref={magic.innerRef}
          {...magic.draggableProps}
          {...magic.dragHandleProps}
        >
          {isEditing ? (
            <form onSubmit={handleSubmit(onEditSubmit)}>
              <input
                {...register("newText", { required: true })}
                type="text"
                defaultValue={toDoText}
                onBlur={() => setIsEditing(false)} //포커스를 잃으면 수정모드 종료
              />
              <button type="submit">저장</button>
            </form>
          ) : (
            <>
              <ToDoText $isDone={isDone}>{toDoText}</ToDoText>
              <div>
                <EditBTN onClick={() => setIsEditing(true)}>✏️</EditBTN>
                <DeleteBTN onClick={() => onDeleteClick(toDoId)}>❌</DeleteBTN>
              </div>
            </>
          )}
        </Card> // 즉시 onClik이 렌더되는 것을 막기 위해, 화살표 함수로 감싸서 사용
      )}
    </Draggable>
  );
}

export default React.memo(DragableCard);
