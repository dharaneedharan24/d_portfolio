import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useIsTouchDevice } from '../../hooks/useIsTouchDevice.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function MagneticCard({
  children,
  className = '',
  maxTilt = 6,
  maxShift = 6,
  ...rest
}) {
  const ref = useRef(null);
  const isTouch = useIsTouchDevice();
  const reducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springConfig = { stiffness: 240, damping: 22, mass: 0.5 };
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);

  const handleMouseMove = (event) => {
    if (isTouch || reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;

    x.set(relX * maxShift * 2);
    y.set(relY * maxShift * 2);
    rotateY.set(relX * maxTilt * 2);
    rotateX.set(-relY * maxTilt * 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      style={
        isTouch || reducedMotion
          ? undefined
          : {
              x: smoothX,
              y: smoothY,
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
              transformPerspective: 900,
            }
      }
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
