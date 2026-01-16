"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { VideoCall, SignalingMessage, CallParticipant } from "../types";
import { videoService } from "../service";
import { VideoControls } from "./VideoControls";

interface VideoCallModalProps {
    call: VideoCall;
    localUserId: string;
    remoteUser: CallParticipant;
    isCaller: boolean;
    onCallEnded: () => void;
}

export function VideoCallModal({
    call,
    localUserId,
    remoteUser,
    isCaller,
    onCallEnded,
}: VideoCallModalProps) {
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [connectionState, setConnectionState] = useState<string>("connecting");
    const [callDuration, setCallDuration] = useState(0);

    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const signalingChannelRef = useRef<ReturnType<typeof videoService.createSignalingChannel> | null>(null);
    const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Handle incoming signaling messages
    const handleSignalingMessage = useCallback(async (message: SignalingMessage) => {
        const pc = peerConnectionRef.current;
        if (!pc) return;

        try {
            if (message.type === 'offer') {
                await pc.setRemoteDescription(new RTCSessionDescription(message.payload as RTCSessionDescriptionInit));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);

                if (signalingChannelRef.current) {
                    await videoService.sendSignal(signalingChannelRef.current, {
                        type: 'answer',
                        payload: answer,
                        from: localUserId,
                    });
                }
            } else if (message.type === 'answer') {
                await pc.setRemoteDescription(new RTCSessionDescription(message.payload as RTCSessionDescriptionInit));
            } else if (message.type === 'ice-candidate') {
                await pc.addIceCandidate(new RTCIceCandidate(message.payload as RTCIceCandidateInit));
            }
        } catch (error) {
            console.error('Signaling error:', error);
        }
    }, [localUserId]);

    // Initialize WebRTC
    useEffect(() => {
        let mounted = true;

        const initializeCall = async () => {
            try {
                // Get user media
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true,
                });

                if (!mounted) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }

                localStreamRef.current = stream;

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                // Create peer connection
                const pc = new RTCPeerConnection(videoService.getIceServers());
                peerConnectionRef.current = pc;

                // Add local tracks
                stream.getTracks().forEach(track => {
                    pc.addTrack(track, stream);
                });

                // Handle remote stream
                pc.ontrack = (event) => {
                    if (remoteVideoRef.current && event.streams[0]) {
                        remoteVideoRef.current.srcObject = event.streams[0];
                    }
                };

                // Handle ICE candidates
                pc.onicecandidate = async (event) => {
                    if (event.candidate && signalingChannelRef.current) {
                        await videoService.sendSignal(signalingChannelRef.current, {
                            type: 'ice-candidate',
                            payload: event.candidate.toJSON(),
                            from: localUserId,
                        });
                    }
                };

                // Handle connection state
                pc.onconnectionstatechange = () => {
                    setConnectionState(pc.connectionState);
                    if (pc.connectionState === 'connected') {
                        // Start duration timer
                        durationIntervalRef.current = setInterval(() => {
                            setCallDuration(prev => prev + 1);
                        }, 1000);
                    } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
                        handleEndCall();
                    }
                };

                // Set up signaling channel
                signalingChannelRef.current = videoService.createSignalingChannel(
                    call.id,
                    localUserId,
                    handleSignalingMessage
                );

                // If caller, create and send offer
                if (isCaller) {
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);

                    // Small delay to ensure channel is ready
                    setTimeout(async () => {
                        if (signalingChannelRef.current && mounted) {
                            await videoService.sendSignal(signalingChannelRef.current, {
                                type: 'offer',
                                payload: offer,
                                from: localUserId,
                            });
                        }
                    }, 500);
                }
            } catch (error) {
                console.error('Failed to initialize call:', error);
                setConnectionState('failed');
            }
        };

        initializeCall();

        // Subscribe to call updates
        const callUpdateChannel = videoService.subscribeToCallUpdates(call.id, (updatedCall) => {
            if (updatedCall.status === 'ended' || updatedCall.status === 'declined') {
                handleEndCall();
            }
        });

        return () => {
            mounted = false;
            cleanup();
            callUpdateChannel.unsubscribe();
        };
    }, [call.id, localUserId, isCaller, handleSignalingMessage]);

    const cleanup = () => {
        if (durationIntervalRef.current) {
            clearInterval(durationIntervalRef.current);
        }
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
        }
        if (signalingChannelRef.current) {
            signalingChannelRef.current.unsubscribe();
        }
    };

    const handleEndCall = async () => {
        try {
            await videoService.endCall(call.id);
        } catch (error) {
            console.error('Error ending call:', error);
        }
        cleanup();
        onCallEnded();
    };

    const handleToggleMute = () => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMuted(!audioTrack.enabled);
            }
        }
    };

    const handleToggleCamera = () => {
        if (localStreamRef.current) {
            const videoTrack = localStreamRef.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsCameraOff(!videoTrack.enabled);
            }
        }
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 z-50 bg-black">
            {/* Remote Video (Full Screen) */}
            <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Connection Status Overlay */}
            {connectionState !== 'connected' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="w-24 h-24 rounded-full overflow-hidden mb-4 ring-4 ring-white/20">
                        <img
                            src={remoteUser.photos[0]}
                            alt={remoteUser.first_name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{remoteUser.first_name}</h3>
                    <p className="text-zinc-400 capitalize">{connectionState}...</p>
                    <div className="mt-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent" />
                    </div>
                </div>
            )}

            {/* Local Video (Picture-in-Picture) */}
            <div className="absolute top-4 right-4 w-32 h-44 md:w-40 md:h-56 rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/20">
                <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />
                {isCameraOff && (
                    <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-zinc-500">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                        </svg>
                    </div>
                )}
            </div>

            {/* Call Duration */}
            {connectionState === 'connected' && (
                <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full">
                    <span className="text-white font-mono">{formatDuration(callDuration)}</span>
                </div>
            )}

            {/* Remote User Name */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full">
                <span className="text-white font-medium">{remoteUser.first_name}</span>
            </div>

            {/* Controls */}
            <VideoControls
                isMuted={isMuted}
                isCameraOff={isCameraOff}
                onToggleMute={handleToggleMute}
                onToggleCamera={handleToggleCamera}
                onEndCall={handleEndCall}
            />
        </div>
    );
}
