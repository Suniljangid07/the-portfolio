'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import {
    FiVolume2,
    FiVolumeX,
    FiPlay,
    FiFileText,
    FiChevronRight,
    FiHexagon,
} from 'react-icons/fi';
import { useGameStore, zones, screens, mapTitle, profileTitle } from '@/lib/useGameStore';
import { heroSignals } from '@/lib/data';
import { audio, play, ambience } from '@/lib/sound-engine';
import { World } from '@/components/game/World';
import { CountUp } from '@/components/ui/count-up';
import { Hud } from '@/components/hud/Hud';
import { Zones } from '@/components/zones/Zones';
const roles = [
    ...heroSignals,
    'Scalable Backend Architecture',
    'Low-Latency Distributed Systems',
];
export default function Home() {
    const position = useRef([0, 4]);
    const g = useGameStore(),
        [zone, set] = useState(-1),
        [express, mode] = useState(false),
        [sound, mute] = useState(true),
        [music, drone] = useState(false),
        [role, rotate] = useState(0);
    const boot = zone === -1;
    function go(n: number) {
        if (n === 0 && express) n = screens.dossier;
        if (n >= 0 && n < zones.length) g.award('z' + n);
        if (n === screens.terminal) g.award('root');
        set(n);
    }
    function launch(quick = false, reset = false) {
        if (
            reset &&
            g.flags.length &&
            !confirm('Start a new campaign and replace your saved progress?')
        )
            return;
        audio(sound);
        if (reset) {
            position.current = [0, 4];
        }
        mode(quick);
        g.award('z0', reset);
        set(quick ? screens.dossier : 0);
    }
    useEffect(() => {
        if (
            zone !== 0 ||
            matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const timer = setInterval(
            () => rotate((v) => (v + 1) % roles.length),
            3000,
        );
        return () => clearInterval(timer);
    }, [zone]);
    useEffect(() => {
        function key(e: KeyboardEvent) {
            if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
            const k = e.key.toLowerCase();
            if (boot) {
                if (k === 'enter' && document.activeElement === document.body)
                    launch();
                return;
            }
            if (k === 'escape') {
                if ((zone === screens.dossier && express) || zone === 0)
                    set(-1);
                else go(0);
                return;
            }
            if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName))
                return;
            if (k === 'm') go(zone === screens.map ? 0 : screens.map);
            if (e.code === 'Backquote') go(screens.terminal);
            if (/^[1-9]$/.test(k) && +k <= zones.length) go(+k - 1);
        }
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    });
    const volume = (
        <div className="volume">
            <button
                aria-label="Ambient synth"
                title="Ambient synth"
                aria-pressed={music}
                onClick={() => {
                    if (!sound) {
                        audio(true);
                        mute(true);
                    }
                    ambience(!music);
                    drone(!music);
                }}
            >
                ♫
            </button>
            <button
                aria-label={sound ? 'Mute' : 'Unmute'}
                onClick={() => {
                    audio(!sound);
                    mute(!sound);
                }}
            >
                {sound ? <FiVolume2 /> : <FiVolumeX />} SFX{' '}
                {sound ? 'ON' : 'OFF'}
            </button>
        </div>
    );
    return (
        <MotionConfig reducedMotion="user">
            <main
                onPointerDown={() => audio(sound)}
                onMouseOver={(e) => {
                    if ((e.target as HTMLElement).matches('button,a'))
                        play([900]);
                }}
            >
                {boot ? (
                    <>
                        <World boot go={go} />
                        <div className="mast">
                            <strong>
                                <FiHexagon /> SUNIL OS <i>{'//'}</i>{' '}
                                <span>THE PROTOCOL ODYSSEY</span>
                            </strong>
                            {volume}
                        </div>
                        <section className="title">
                            <small>
                                <em /> PLAYER 01 · SYSTEM ONLINE
                            </small>
                            <h1>
                                SUNIL
                                <br />
                                <span>JANGID</span>
                            </h1>
                            <h2>Architect of Real-Time &amp; AI Systems</h2>
                            {g.flags.length > 0 && (
                                <button
                                    className="primary"
                                    onClick={() => launch()}
                                >
                                    <FiPlay /> Continue Campaign{' '}
                                    <FiChevronRight />
                                </button>
                            )}
                            <button
                                className={g.flags.length ? '' : 'primary'}
                                onClick={() => launch(false, true)}
                            >
                                <FiPlay />{' '}
                                {g.flags.length ? 'New Game' : 'Enter Campaign'}{' '}
                                <FiChevronRight />
                            </button>
                            <button onClick={() => launch(true)}>
                                <FiFileText /> View {profileTitle}{' '}
                                <small>Recruiter Mode</small>
                            </button>
                        </section>
                        <footer>
                            <span>SYS. VER 2.0.0</span>
                            <i /> <span>01 / PORTFOLIO CITY</span>
                        </footer>
                    </>
                ) : (
                    <>
                        <Hud
                            g={g}
                            go={go}
                            zone={zone}
                            express={express}
                            toggle={() => {
                                mode(!express);
                                set(express ? 0 : screens.dossier);
                            }}
                        />
                        {volume}
                        {zone === 0 ? (
                            <div className="arena">
                                <World
                                    boot={false}
                                    go={go}
                                    position={position}
                                    game={g}
                                />
                                <div className="signal">
                                    <b>{roles[role]}</b>
                                    <small>
                                        <CountUp end={4} />+ years building ·{' '}
                                        <CountUp end={11} /> case studies
                                        shipped · <CountUp end={8} />+
                                        integration APIs
                                    </small>
                                </div>
                                <button
                                    className="instructions"
                                    onClick={() => go(screens.dossier)}
                                >
                                    W/S walk · A/D turn · Drag to look · Tap a
                                    tower label · Profile ↗
                                </button>
                            </div>
                        ) : (
                            <motion.section
                                key={zone}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.18 }}
                                className="panel"
                            >
                                <h2>
                                    <button
                                        onClick={() =>
                                            zone === screens.dossier && express
                                                ? set(-1)
                                                : go(0)
                                        }
                                    >
                                        Esc ×
                                    </button>
                                    {zones[zone] ||
                                        [
                                            mapTitle,
                                            profileTitle,
                                            'Trophies',
                                            'Root Terminal',
                                        ][zone - screens.map]}
                                </h2>
                                <Zones
                                    zone={zone}
                                    g={g}
                                    go={go}
                                    express={express}
                                />
                            </motion.section>
                        )}
                    </>
                )}
                {g.toast && <output>{g.toast}</output>}
            </main>
        </MotionConfig>
    );
}
