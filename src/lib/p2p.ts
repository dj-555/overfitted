import type { Room } from 'trystero/nostr';
import type { PeerInfo, RoomNote } from '@/types/museum';

export type PosePayload = {
  x: number;
  y: number;
  z: number;
  name: string;
  color: string;
  room: string;
};

export type BluffChallengePayload = {
  id: string;
  challenger: string;
  cardId: string;
  cardTitle: string;
  pitch: string;
  year: number;
  isReal: number; // 1 = real, 0 = hallucination (number satisfies JsonValue cleanly)
};

/**
 * High-frequency 3D avatar positions stored outside React state so useFrame()
 * reads them at 60 FPS without causing DOM re-renders.
 */
export const livePeerPoses = new Map<string, PosePayload>();

type PoseAction = (data: PosePayload, targetPeers?: string[]) => Promise<void[]>;
type NoteAction = (data: RoomNote, targetPeers?: string[]) => Promise<void[]>;
type BluffAction = (data: BluffChallengePayload, targetPeers?: string[]) => Promise<void[]>;

class P2PManager {
  private room: Room | null = null;
  private sendPoseAction: PoseAction | null = null;
  private sendNoteAction: NoteAction | null = null;
  private sendBluffAction: BluffAction | null = null;
  private currentRoomId = '';
  private lastBroadcast = 0;

  public connect(
    roomId: string,
    localPeer: { name: string; color: string },
    callbacks: {
      onPeersChange: (peers: Record<string, PeerInfo>) => void;
      onNoteReceived: (note: RoomNote) => void;
      onBluffReceived?: (bluff: BluffChallengePayload) => void;
    }
  ) {
    if (typeof window === 'undefined') return;
    if (this.currentRoomId === roomId && this.room) return;

    this.disconnect();
    this.currentRoomId = roomId;

    const peerMap: Record<string, PeerInfo> = {};

    try {
      void import('trystero/nostr').then(({ joinRoom }) => {
        if (this.currentRoomId !== roomId) return;
        const room = joinRoom(
          {
            appId: 'chronomusee-2046-ndi',
            relayUrls: [
              'wss://relay.damus.io',
              'wss://nos.lol',
              'wss://relay.snort.social',
            ],
          },
          roomId
        );
        this.room = room;

        const [sendPose, getPose] = room.makeAction<PosePayload>('pose');
        const [sendNote, getNote] = room.makeAction<RoomNote>('note');
        const [sendBluff, getBluff] = room.makeAction<BluffChallengePayload>('bluff');
        this.sendPoseAction = sendPose as unknown as PoseAction;
        this.sendNoteAction = sendNote as unknown as NoteAction;
        this.sendBluffAction = sendBluff as unknown as BluffAction;

        room.onPeerJoin((peerId) => {
          peerMap[peerId] = {
            id: peerId,
            name: `Voyageur-${peerId.slice(0, 4)}`,
            color: '#38BDF8',
            room: roomId,
            lastSeen: Date.now(),
          };
          callbacks.onPeersChange({ ...peerMap });
          void sendPose({
            x: 0,
            y: 1.5,
            z: 5,
            name: localPeer.name,
            color: localPeer.color,
            room: roomId,
          });
        });

        room.onPeerLeave((peerId) => {
          delete peerMap[peerId];
          livePeerPoses.delete(peerId);
          callbacks.onPeersChange({ ...peerMap });
        });

        getPose((payload, peerId) => {
          livePeerPoses.set(peerId, payload);
          peerMap[peerId] = {
            id: peerId,
            name: payload.name,
            color: payload.color,
            room: payload.room,
            lastSeen: Date.now(),
          };
          callbacks.onPeersChange({ ...peerMap });
        });

        getNote((note) => {
          callbacks.onNoteReceived(note);
        });

        getBluff((bluff) => {
          callbacks.onBluffReceived?.(bluff);
        });
      });
    } catch {
      // Fail silently if WebRTC is blocked in restricted environments
    }
  }

  public broadcastPose(payload: PosePayload) {
    const now = performance.now();
    if (now - this.lastBroadcast < 100) return; // 10 Hz throttle
    this.lastBroadcast = now;
    if (this.sendPoseAction) {
      void this.sendPoseAction(payload);
    }
  }

  public broadcastNote(note: RoomNote) {
    if (this.sendNoteAction) {
      void this.sendNoteAction(note);
    }
  }

  public broadcastBluff(bluff: BluffChallengePayload) {
    if (this.sendBluffAction) {
      void this.sendBluffAction(bluff);
    }
  }

  public disconnect() {
    try {
      this.room?.leave();
    } catch {
      // Ignore cleanup error
    }
    this.room = null;
    this.sendPoseAction = null;
    this.sendNoteAction = null;
    this.sendBluffAction = null;
    this.currentRoomId = '';
    livePeerPoses.clear();
  }
}

export const p2pManager = new P2PManager();
