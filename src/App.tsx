import { DragDropContext, type DropResult } from "react-beautiful-dnd";
import { createGlobalStyle } from "styled-components";
import { toDosState } from "./atoms";
import { useRecoilState } from "recoil";
import styled from "styled-components";
import Board from "./Component/Board";

export const GlobalStyle = createGlobalStyle`
  html, body, div, span, applet, object, iframe,
  h1, h2, h3, h4, h5, h6, p, blockquote, pre,
  a, abbr, acronym, address, big, cite, code,
  del, dfn, em, img, ins, kbd, q, s, samp,
  small, strike, strong, sub, sup, tt, var,
  b, u, i, center,
  dl, dt, dd, ol, ul, li,
  fieldset, form, label, legend,
  table, caption, tbody, tfoot, thead, tr, th, td,
  article, aside, canvas, details, embed, 
  figure, figcaption, footer, header, hgroup, 
  menu, nav, output, ruby, section, summary,
  time, mark, audio, video {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 100%;
    font: inherit;
    vertical-align: baseline;
  }
  /* HTML5 display-role reset for older browsers */
  article, aside, details, figcaption, figure, 
  footer, header, hgroup, menu, nav, section {
    display: block;
  }
  body {
    font-family: 'Noto Sans KR', sans-serif;
    line-height: 1;
    background-color:${(props) => props.theme.bgColor};
    color: black
    

  }
  ol, ul {
    list-style: none;
  }
  blockquote, q {
    quotes: none;
  }
  blockquote:before, blockquote:after,
  q:before, q:after {
    content: '';
    content: none;
  }
  table {
    border-collapse: collapse;
    border-spacing: 0;
  }
  a {
    text-decoration: none;
    color: inherit;
  }
  * {
    box-sizing: border-box;
  }

`;

const Wrapper = styled.div`
  display: flex;
  max-width: 680px;
  width: 100%;
  margin: 0 auto;
  justify-content: center;
  align-items: center;
  height: 100vh;
`;

const Boards = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  width: 100%;
  gap: 10px;
`;

function App() {
  const [toDos, setToDos] = useRecoilState(toDosState);
  const onDragEnd = (info: DropResult) => {
    console.log(info);
    const { destination, source } = info;
    if (!destination) return; //destination이 정의 되지 않았을 때, 함수종료
    // same board movement
    if (destination?.droppableId === source.droppableId) {
      setToDos((allBoards) => {
        const boardCopy = [...allBoards[source.droppableId]]; //source의 droppableId로 부터 array복사과정
        const taskObj = boardCopy[source.index]; //toDo object전체를 가져옴
        // 1) Delete item on source.index
        boardCopy.splice(source.index, 1);
        // 2) Put back the item on the destination.index
        boardCopy.splice(destination?.index, 0, taskObj);
        return {
          ...allBoards, //수정이 되지 않은 기존 board return
          [source.droppableId]: boardCopy, // item이 움직인, 복사본 board를 return
        };
      });
    }
    // cross board movment
    if (destination.droppableId !== source.droppableId) {
      setToDos((allBoards) => {
        const sourceBoard = [...allBoards[source.droppableId]]; //이동이 시작된 지점의 boardId를 얻음
        const taskObj = sourceBoard[source.index];
        sourceBoard.splice(source.index, 1);
        const destinationBoard = [...allBoards[destination.droppableId]]; //움직임이 끝나는 boardId를 얻음
        const updateTask = {
          ...taskObj,
          isDone: destination.droppableId === "Done",
        };
        destinationBoard.splice(destination.index, 0, updateTask);
        return {
          ...allBoards,
          [source.droppableId]: sourceBoard,
          [destination.droppableId]: destinationBoard,
        };
      });
    }
    // done 보드 이동시 취소선 구현(위, crossBoard랑 로직통합)
    /*     if (destination.droppableId === "done") {
      setToDos((allBoards) => {
        const sourceBoard = [...allBoards[source.droppableId]]; // 원래 보드 상태 복사
        const taskObj = sourceBoard[source.index];
        const destinationBoard = [
          ...allBoards[destination.droppableId],
          { ...taskObj, isDone: true },
        ];
        sourceBoard.splice(source.index, 1);
        return {
          ...allBoards,
          [source.droppableId]: sourceBoard,
          [destination.droppableId]: destinationBoard,
        };
      });
    } */
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Wrapper>
        <Boards>
          {Object.keys(toDos).map((boardId) => (
            <Board boardId={boardId} key={boardId} toDos={toDos[boardId]} />
          ))}
        </Boards>
      </Wrapper>
    </DragDropContext>
  );
}

export default App;
