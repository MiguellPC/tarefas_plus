import Head from 'next/head';
import styles from './styles.module.css';
import { GetServerSideProps } from 'next';

import { db } from '@/services/firebaseConnection';
import {
  doc,
  collection,
  query,
  where,
  getDoc,
  addDoc,
  getDocs,
  deleteDoc,
} from 'firebase/firestore';
import { TextArea } from '@/components/textArea';
import { useSession } from 'next-auth/react';
import { ChangeEvent, useState } from 'react';
import { FaTrash } from 'react-icons/fa';

interface TaskProps {
  item: {
    tarefa: string;
    created: string;
    public: boolean;
    user: string;
    taskId: string;
  };
  allComments: CommentProps[];
}

interface CommentProps {
  id: string;
  comment: string;
  taskId: string;
  user: string;
  name: string;
}

export default function Task({ item, allComments }: TaskProps) {
  const { data: session } = useSession();

  const [input, setInput] = useState('');
  const [comments, setComments] = useState<CommentProps[]>(
    allComments || [],
  );

  async function handleCommentSubmit(
    event: React.SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (input.trim() === '') return;

    if (!session?.user?.email || !session?.user?.name) return;

    try {
      const docRef = await addDoc(collection(db, 'comments'), {
        comment: input,
        created: new Date(),
        user: session?.user?.email,
        name: session?.user?.name,
        taskId: item.taskId,
      });

      const data = {
        id: docRef.id,
        comment: input,
        user: session?.user?.email,
        name: session?.user?.name,
        taskId: item.taskId,
      };

      setComments((oldItem) => [...oldItem, data]);
      setInput('');
    } catch (error) {
      console.error(error);
    }
  }

  async function handleDeleteComment(id: string) {
    try {
      const docRef = doc(db, 'comments', id);
      await deleteDoc(docRef);

      const deleteComments = comments.filter(
        (comm) => comm.id !== id,
      );
      setComments(deleteComments);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Detalhes da tarefa</title>
      </Head>

      <main className={styles.main}>
        <h1>Tarefa</h1>
        <article className={styles.task}>
          <p>{item.tarefa}</p>
        </article>
      </main>

      <section className={styles.commentsContainer}>
        <h2>Deixar comentário</h2>

        <form onSubmit={handleCommentSubmit}>
          <TextArea
            placeholder="Digite seu comentário..."
            value={input}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              setInput(event.target.value)
            }
          />
          <button disabled={!session?.user} className={styles.button}>
            Enviar comentário
          </button>
        </form>
      </section>

      <section className={styles.commentsContainer}>
        <h2>Todos comentários</h2>

        {comments.length ? (
          comments.map((item) => (
            <article key={item.id} className={styles.comment}>
              <div className={styles.headComment}>
                <label className={styles.commentsLabel}>
                  {item.name}
                </label>
                {item.user === session?.user?.email && (
                  <button
                    className={styles.buttonTrash}
                    onClick={() => handleDeleteComment(item.id)}>
                    <FaTrash size={18} color="#ea3140" />
                  </button>
                )}
              </div>
              <p>{item.comment}</p>
            </article>
          ))
        ) : (
          <span>Nenhum comentário foi encontrado...</span>
        )}
      </section>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({
  params,
}) => {
  const id = params?.id as string;

  const q = query(
    collection(db, 'comments'),
    where('taskId', '==', id),
  );
  const snapshotComments = await getDocs(q);

  let allComments: CommentProps[] = [];
  snapshotComments.forEach((doc) => {
    allComments.push({
      id: doc.id,
      comment: doc.data().comment,
      user: doc.data().user,
      name: doc.data().name,
      taskId: doc.data().taskId,
    });
  });

  const docRef = doc(db, 'tarefas', id);
  const snapshot = await getDoc(docRef);

  if (snapshot.data() === undefined) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    };
  }

  if (!snapshot.data()?.public) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    };
  }

  const miliseconds = snapshot.data()?.created?.seconds * 1000;

  const task = {
    tarefa: snapshot.data()?.tarefa,
    public: snapshot.data()?.public,
    createad: new Date(miliseconds).toLocaleDateString(),
    user: snapshot.data()?.user,
    taskId: id,
  };

  return {
    props: {
      item: task,
      allComments: allComments,
    },
  };
};
