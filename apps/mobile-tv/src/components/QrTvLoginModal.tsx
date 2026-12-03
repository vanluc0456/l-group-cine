import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { UserDTO } from '@cineflow/shared-types';
import { mobileApi } from '../api';

interface QrTvLoginModalProps {
  visible: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, user: UserDTO) => void;
}

export function QrTvLoginModal({ visible, onClose, onAuthenticated }: QrTvLoginModalProps) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('Đang tạo mã phiên...');

  useEffect(() => {
    if (!visible) return;
    let active = true;
    let interval: ReturnType<typeof setInterval> | null = null;

    mobileApi
      .createQrSession()
      .then((res) => {
        if (!active) return;
        setSessionId(res.sessionId);
        setStatus('Mở Web/Điện thoại -> Đăng nhập -> Nhập mã phiên bên dưới để kết nối TV.');

        interval = setInterval(async () => {
          try {
            const poll = await mobileApi.pollQrSession(res.sessionId);
            if (poll.status === 'confirmed' && poll.token && poll.user) {
              if (interval) clearInterval(interval);
              onAuthenticated(poll.token, poll.user);
              onClose();
            } else if (poll.status === 'expired') {
              if (interval) clearInterval(interval);
              setStatus('Mã phiên đã hết hạn. Vui lòng đóng và thử lại.');
            }
          } catch {
            // ignore transient network errors during polling
          }
        }, 2500);
      })
      .catch(() => setStatus('Không tạo được phiên đăng nhập QR.'));

    return () => {
      active = false;
      if (interval) clearInterval(interval);
    };
  }, [visible, onAuthenticated, onClose]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.heading}>Đăng nhập nhanh trên Tivi</Text>
          <Text style={styles.desc}>{status}</Text>
          {sessionId && (
            <View style={styles.codeBox}>
              <Text style={styles.codeLabel}>MÃ PHIÊN TV</Text>
              <Text selectable style={styles.codeValue}>
                {sessionId}
              </Text>
            </View>
          )}
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Đóng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  box: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#141821',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  desc: {
    color: '#CBD5E1',
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  codeBox: {
    marginTop: 18,
    backgroundColor: '#0B0D12',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  codeLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  codeValue: {
    color: '#F59E0B',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 6,
  },
  closeBtn: {
    marginTop: 20,
    backgroundColor: '#E50914',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
