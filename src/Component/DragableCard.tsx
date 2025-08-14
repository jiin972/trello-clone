import React from "react";
import { Draggable } from "react-beautiful-dnd";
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
`;

interface IDraggableCardProps {
  // props에 대한 type 정의
  toDoId: number;
  toDoText: string;
  index: number;
}

function DragableCard({ toDoId, toDoText, index }: IDraggableCardProps) {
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
          {toDoText}
        </Card>
      )}
    </Draggable>
  );
}

export default React.memo(DragableCard);
