import { Droppable } from "react-beautiful-dnd";
import DragableCard from "./DragableCard";
import styled from "styled-components";
import { useForm } from "react-hook-form";
import { toDosState, type ITodo } from "../atoms";
import { useSetRecoilState } from "recoil";

const Wrapper = styled.div`
  background-color: ${(props) => props.theme.boardColor};
  padding: 10px 0px;
  padding-top: 20px;
  border-radius: 5px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
`;

const Title = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 18px;
  font-weight: 700;
  padding: 10px 0px;
`;

interface IAreaProps {
  $isDraggingOver: boolean;
  $draggingFromThis: boolean;
}

const Area = styled.div<IAreaProps>`
  // props을 interface를 통해 제공받음
  background-color: ${(props) =>
    props.$isDraggingOver
      ? "#dfe6e9"
      : props.$draggingFromThis
      ? "#b2bec3"
      : "transparent"};
  flex-grow: 1;
  transition: background-color 0.3s ease-in-out;
  padding: 10px;
`;

const From = styled.form`
  width: 100%;
  input {
    width: 100%;
  }
`;

interface IBoardProps {
  toDos: ITodo[];
  boardId: string;
}

interface IForm {
  toDo: string;
}

interface IHandelDelete {
  onDeleteClick: (toDoId: number) => void;
}

interface IUpdate {
  onUpdateClick: (toDoId: number, newText: string) => void;
}

function Board({ toDos, boardId }: IBoardProps) {
  const setToDos = useSetRecoilState(toDosState); //State를 가짐
  const { register, setValue, handleSubmit } = useForm<IForm>(); // task입력 부분 담당
  const onValid = ({ toDo }: IForm) => {
    //새로운 객체생성 담당
    const newToDo = {
      id: Date.now(), //toDoId
      text: toDo,
      isDone: false, // done 보드 , 취소선 구현
    };
    setToDos((allBoard) => {
      return { ...allBoard, [boardId]: [newToDo, ...allBoard[boardId]] };
    });
    setValue("toDo", "");
  };
  //삭제를 담당하는 로직
  const onDeleteClick: IHandelDelete["onDeleteClick"] = (toDoId) => {
    setToDos((allBoard) => {
      const boardCopy = [...allBoard[boardId]];
      const newBoard = boardCopy.filter((toDo) => toDo.id !== toDoId);
      console.log(newBoard);
      return {
        ...allBoard,
        [boardId]: newBoard,
      };
    });
  };
  //수정을 담당하는 로직
  const onUpdateClick: IUpdate["onUpdateClick"] = (toDoId, newText) => {
    setToDos((allBoards) => {
      const newBoard = allBoards[boardId].map((toDo) =>
        toDo.id === toDoId
          ? {
              ...toDo,
              text: newText,
            }
          : toDo
      );
      return {
        ...allBoards,
        [boardId]: newBoard,
      };
    });
  };
  return (
    <Wrapper>
      <Title>{boardId}</Title>
      <From onSubmit={handleSubmit(onValid)}>
        <input
          {...register("toDo", { required: true })}
          type="text"
          placeholder={`Add task on ${boardId}`}
        />
      </From>
      <Droppable droppableId={boardId}>
        {(magic, snapshot) => (
          <Area
            $isDraggingOver={snapshot.isDraggingOver}
            $draggingFromThis={Boolean(snapshot.draggingFromThisWith)}
            ref={magic.innerRef}
            {...magic.droppableProps}
          >
            {toDos.map((toDo, index) => (
              <DragableCard
                key={toDo.id}
                index={index}
                toDoId={toDo.id}
                toDoText={toDo.text}
                onDeleteClick={onDeleteClick}
                onUpdateClick={onUpdateClick}
                isDone={toDo.isDone}
              />
            ))}
            {magic.placeholder}
          </Area>
        )}
      </Droppable>
    </Wrapper>
  );
}

export default Board;
