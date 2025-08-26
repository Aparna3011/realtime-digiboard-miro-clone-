import { FormEvent, useEffect, useState } from "react";

import { useRouter } from "next/router";

import { socket } from "@/common/lib/socket";
import { useModal } from "@/common/recoil/modal";
import { useSetRoomId } from "@/common/recoil/room";

import NotFoundModal from "../modals/NotFound";

const Home = () => {
  const { openModal } = useModal();
  const setAtomRoomId = useSetRoomId();

  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");

  const router = useRouter();

  useEffect(() => {
    document.body.style.backgroundColor = "white";
  }, []);

  useEffect(() => {
    socket.on("created", (roomIdFromServer) => {
      setAtomRoomId(roomIdFromServer);
      router.push(roomIdFromServer);
    });

    const handleJoinedRoom = (roomIdFromServer: string, failed?: boolean) => {
      if (!failed) {
        setAtomRoomId(roomIdFromServer);
        router.push(roomIdFromServer);
      } else {
        openModal(<NotFoundModal id={roomId} />);
      }
    };

    socket.on("joined", handleJoinedRoom);

    return () => {
      socket.off("created");
      socket.off("joined", handleJoinedRoom);
    };
  }, [openModal, roomId, router, setAtomRoomId]);

  useEffect(() => {
    socket.emit("leave_room");
    setAtomRoomId("");
  }, [setAtomRoomId]);

  const handleCreateRoom = () => {
    socket.emit("create_room", username);
  };

  const handleJoinRoom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (roomId) socket.emit("join_room", roomId, username);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background: "linear-gradient(120deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      {/* Animated background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] bg-purple-300 opacity-30 rounded-full filter blur-3xl animate-pulse z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-300 opacity-30 rounded-full filter blur-3xl animate-pulse z-0" />
      <div className="absolute top-1/2 left-1/2 w-[200px] h-[200px] bg-pink-200 opacity-20 rounded-full filter blur-2xl animate-pulse z-0" style={{ transform: "translate(-50%, -50%)" }} />

      <div className="relative z-10 bg-white/60 backdrop-blur-2xl shadow-2xl rounded-3xl p-10 w-full max-w-md flex flex-col items-center border border-white/30">
        <div className="mb-8 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-400 flex items-center justify-center mb-4 shadow-xl border-4 border-white/40">
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24">
              <rect width="24" height="24" rx="12" fill="#fff" />
              <path d="M7 17V7h10v10H7z" fill="#764ba2" />
              <path d="M9 9h6v6H9V9z" fill="#667eea" />
            </svg>
          </div>
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-purple-500 mb-2 drop-shadow-lg tracking-tight">
            Digiboard
          </h1>
          <h3 className="text-lg text-zinc-700 font-medium italic tracking-wide">
            Real-time whiteboard collaboration
          </h3>
        </div>

        <div className="w-full mb-6">
          <label className="block font-semibold text-zinc-700 mb-1">
            Enter your name
          </label>
          <input
            className="input w-full px-4 py-2 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-indigo-400 outline-none transition shadow-sm bg-white/80"
            id="username"
            placeholder="Username..."
            value={username}
            onChange={(e) => setUsername(e.target.value.slice(0, 15))}
          />
        </div>

        <div className="w-full flex items-center my-4">
          <div className="flex-1 h-px bg-zinc-200" />
          <span className="mx-3 text-zinc-400 font-semibold tracking-wide">Join a room</span>
          <div className="flex-1 h-px bg-zinc-200" />
        </div>

        <form
          className="w-full flex flex-col gap-3"
          onSubmit={handleJoinRoom}
        >
          <label htmlFor="room-id" className="font-semibold text-zinc-700">
            Room ID
          </label>
          <input
            className="input w-full px-4 py-2 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-indigo-400 outline-none transition shadow-sm bg-white/80"
            id="room-id"
            placeholder="Room id..."
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button
            className="btn bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-purple-500 text-white font-bold py-2 rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-200"
            type="submit"
          >
            Join
          </button>
        </form>

        <div className="w-full flex items-center my-6">
          <div className="flex-1 h-px bg-zinc-200" />
          <span className="mx-3 text-zinc-400 font-semibold">or</span>
          <div className="flex-1 h-px bg-zinc-200" />
        </div>

        <div className="w-full flex flex-col items-center gap-2">
          <h5 className="font-semibold text-zinc-700 mb-2">Create new room</h5>
          <button
            className="btn bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 text-white font-bold py-2 px-8 rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition-all duration-200"
            onClick={handleCreateRoom}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
